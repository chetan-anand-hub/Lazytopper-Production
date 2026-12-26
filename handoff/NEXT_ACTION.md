## 2026-12-26 (daily; covers 25 Dec + 26 Dec morning merges, written 26 Dec IST) - trunk #2242, #2243, #2245, #2244, #2246 (trunk `f6159c70`)

*(The owner items of every block below stand.)*

1. **Thu 31 Dec:** decide Class 12 on orders and spend (price, or pause the ads). **Fri 1 Jan:** judge the Class 10 Test Series budget and the first two ad Fridays.
2. `[FU-ADMIN-SERIES-TOTALS]`: money reporting, independent review.
3. `[FU-GRADER-STEP-GROUPING]` with `[FU-PHYS-CT18-Q9-ECF]` in one grading lane, then `[FU-NOTEBOOK-FIGURES]`, then `[FU-PHYS-HELD-ROWS]`.
4. `#2179`: rebase, independent review, two live surfaces.
5. Request indexing for the Applied Maths trends page, `/class-12/pricing` and `/notes/real-numbers`.
6. Owner to decide: Class 12 free test without sign-in; chapter-wise practice; Biology scope.

## 2026-12-21 (daily, fourth of the day; one grading fix, written 21 Dec IST) - trunk #2232 (trunk `40cc47be`)

`[FU-PHYS-ECF-INDEPENDENT]` is DONE (`#2232`). The rest of the block below stands; first grading item is now `[FU-GRADER-STEP-GROUPING]`, then `[FU-NOTEBOOK-FIGURES]`.

## 2026-12-21 (daily, third of the day; evening close, written 21 Dec IST) - trunk #2230 (trunk `9c57f0f7`)

*(The owner items of every block below stand.)*

1. **22 Dec:** Physics ad approved? Ad strength? Then the all-campaign ads review.
2. Fix `[FU-PHYS-ECF-INDEPENDENT]` (grading lane: six surfaces, independent review) and `[FU-NOTEBOOK-FIGURES]`.
3. Correct the flagged Physics rows `[FU-PHYS-HELD-ROWS]`; confirm the Physics board date on CBSE's own date sheet.
4. `#2179`: rebase, resolve conflicts, independent review, then two live surfaces.
5. Owner to decide: chapter-wise practice for Class 12 (3,681 Physics bank rows are in no test).

Items 1 and 2 of the block below (live Full Mock, Physics PDFs, Physics ads) are DONE.

## 2026-12-21 (daily, second of the day; covers 21 Dec afternoon merges, written 21 Dec IST) - trunk #2226, #2222, #2225, #2223, #2227, #2228, #2224 (trunk `6b24e1de`)

*(The owner items of every block below stand.)* Trunk at writing: **`6b24e1de`** (`#2224`).

1. **Live Physics Full Mock from photos** and a **paid Physics graded-sheet and answer-key PDF** have NOT been checked live (CT-18 was; the full paper only through the harness). Both reached grading surfaces (CLAUDE.md section 4a) need a live run before the lane is PASS. [coordinator]
2. **Physics ads: pending.** Not started; the Physics GitHub Actions variable `VITE_C12_PHYS` is set. [coordinator]
3. Correct the about 45 flagged bank rows `[FU-PHYS-HELD-ROWS]`; confirm the Physics board date against CBSE's own date sheet (16 Feb 2027 is provisional).
4. New: `[FU-PHYS-HELD-ROWS]`, `[FU-PHYS-TRENDS-PIN]`, `[FU-SOLUTION-REGISTRY-SPLIT]`, `[FU-PHYS-OR-CHOICE]`, `[FU-FLAKE-PAYRESCUE]`, `[FU-FLAKE-FM-INTERRUPTED]`, `[FU-CBQ-COPY-35]`, `[FU-C12EVAL-WINDOWS]`. Carried from the first 21 Dec block: `[FU-E2E-EMULATOR-400]`, `[FU-NIGHTLY-CLOCK-TIMEOUT]` (issue `#2219`), `#2179` review, `[FU-PHYS-SYMBOLS-RESIDUE]`, `[FU-PHYS-NOT-INGESTED]`.

**Merge rule (stands):** merge only when Railway shows no grading for 10+ min AND GA Realtime shows no paper / test page open. Owner, 21 Dec 11:45: merges are approved for the rest of the session.

**Owner to-dos (remind):** repo back to private (`[FU-REPO-PRIVATE]`); Google Ads balance; AI Studio backup payment; Meta daily spend from Pallabi; Resend plan; reCAPTCHA Enterprise check; live check of `#2198`.

## 2026-12-21 (daily; covers 20 Dec + 21 Dec morning merges, written 21 Dec IST) - trunk #2192 to #2211, #2215; then #2213, #2218, #2217, #2212, #2214, #2216 (trunk `f3cfd3d4`)

*(The owner items of every block below stand.)* Trunk at writing: **`f3cfd3d4`** (`#2216`).

1. **PHYS-PAPERS-1** (80 papers: 30 chapter tests + 50 full 70-mark) is in build. Until papers are pinned in `server/data/testSeriesPapersC12Phys.json` Physics cannot be sold. [coordinator]
2. **Live grader test (cofounder, owner ruling 21 Dec 00:06) once `c12-phys` papers exist:** one Physics Chapter Test + one Full Mock from photos (ray diagram, sign convention, an impossible answer, an alternative method); confirm Maths and Chemistry unchanged. Both reached surfaces must be named (CLAUDE.md section 4a); until then the lane is PARTIAL.
3. **Paid golden eval (approved 21 Dec 00:03):** run on the owner's laptop with the eval key; check the AI Studio balance first (see `[FU-PHYS-GRADER-EVALS]`).
4. Final-pass blind solve DONE 21 Dec (EMI-120..129, ACC-138..147, EMW-096..102). [coordinator]
5. PHYS-LAUNCH-1 (Exam Trends, chips, SEO; same tabbed structure as Maths and Chemistry) is in build. Owner, 21 Dec 11:47: launch Physics when it passes all tests and everything is green. Confirm the board date against CBSE's own date sheet.
6. New: `[FU-E2E-EMULATOR-400]`, `[FU-NIGHTLY-CLOCK-TIMEOUT]` (issue `#2219`). Carried from 19 Dec: `#2179` review, `[FU-PARENT-LEFT-INCOMPLETE]`, `[FU-SHEET-Q33-LENIENT]`, `[FU-PERF3-HEADROOM-200B]`, `[FU-C12-TRIAL-UI]`, `[FU-ME-LEFT-BLANK]`, `[FU-SCIENCE-ADS-NEGATIVES]`.

**Merge rule (stands):** merge only when Railway shows no grading for 10+ min AND GA Realtime shows no paper / test page open. Owner, 21 Dec 11:45: merges are approved for the rest of the session.

**Lessons for lanes.** Never `--force` regenerate a bank from a staged or older base: rebase on trunk and apply only your own diff. The 8 GB box runs out of memory with several builds at once. Lane-overlap blocks non-draft PRs that share files, so queue them as drafts. After `#2214`, the committed `.ts` Physics bank is the source of truth (row files for `#2216` were not saved); `cbq.mjs` rebuilds `CBQ_REPORT.md` from the bank.

**Owner to-dos (remind):** repo back to private (`[FU-REPO-PRIVATE]`); Google Ads balance; AI Studio backup payment; Meta daily spend from Pallabi; Resend plan; reCAPTCHA Enterprise check; live check of `#2198` (set one of the four accounts to Class 12 in the admin tool).

## 2026-12-19 (daily; covers 19 Dec merges, written 19 Dec IST) - trunk #2165 to #2175, #2177, #2178, #2180 to #2186, #2188 (trunk `49abe221`)

*(The owner items of every block below stand.)* Trunk at writing: **`49abe221`** (`#2188`).

1. **`#2187` NA-INCOMPLETE-1 merged (`14d5655`, 23:16 IST):** live-check Akash's paper FM-C12S-02-S1 (Not attempted 5, Left incomplete 6.5, 38.5/80) on two surfaces; then `[FU-PARENT-LEFT-INCOMPLETE]` and a ruling on `[FU-ME-LEFT-BLANK]`. PERF-3 entry headroom is ~116 bytes in CI: plan a code split before any entry-chunk growth.
2. **`#2179` TS-OR-CHOICE-1** (draft): internal OR choices in Class 12 papers.
3. `[FU-SHEET-Q33-LENIENT]`, `[FU-C12-TRIAL-UI]`, `[FU-PERF3-HEADROOM-200B]` (plan a code split before the next entry import).
4. **Ads:** first day of the Chemistry ad group (Rs 500/day); `[FU-SCIENCE-ADS-NEGATIVES]` when Physics / Biology ad groups come.
5. Carried: `[FU-C12-APPLIED-CHAPTER-LIST]`, `[FU-C12-LCP-8S]`, `[FU-INP-244]`, production-model Hinglish re-check.

**Merge rule (from the `#2181` incident):** merge only when Railway shows no grading for 10+ min AND GA Realtime shows no paper / test page open.

**Lessons for lanes.** Any new download changes the pinned `guardDownload` counts in `limits.test.tsx` and `limits.packOwned.test.tsx`: update both. A new test that reads the clock needs `node lazytopper/scripts/testClock/dateSensitive.mjs --write`.

**Owner to-dos (remind):** repo back to private (`[FU-REPO-PRIVATE]`); Google Ads balance; AI Studio backup payment; Meta daily spend from Pallabi; Resend plan; reCAPTCHA Enterprise check.

## 2026-12-18 (daily; covers 18 Dec merges, written 19 Dec IST) - trunk #2162 (trunk `d9b7aeeb`)

*(The owner items of every block below stand.)* Trunk at writing: **`d9b7aeeb`** (`#2162`).

1. **Ads (read only), 19 Dec after 06:37:** daily cost since 17 Dec, learning status, whether the scheduled check raised Board Pass to Rs 1,950. Judge purchases 22 Dec. No ads on Mondays and Fridays.
2. Channel visits and orders: `ts10_dec`, `ts12_dec`, `formula_sheets`, `tg_start_pin`.
3. `[FU-C12-APPLIED-CHAPTER-LIST]`, then `[FU-C12-LCP-8S]`, `[FU-INP-244]`.
4. Production-model Hinglish re-check; `[FU-PARENT-REPORT-TTL]` Serving check; 13 Dec carry-overs; low tutor leftovers; `[FU-GOOGLE-IOS-HOMESCREEN-REDIRECT]` (low).

**Owner to-dos (remind):** Google Ads balance; AI Studio backup payment; Meta daily spend from Pallabi; two Class 12 test purchases; Resend plan; reCAPTCHA Enterprise check.

## 2026-12-17 (daily; covers 17 Dec merges, written 17 Dec IST) - trunk #2157 to #2158 (trunk `6b84a56e`)

*(The owner items of every block below stand.)* Trunk at writing: **`6b84a56e`** (`#2158`).

1. **Channel posts** for the Class 10 and Class 12 Test Series: drafts are with the owner; post only after his yes.
2. **Ads:** 19 Dec Board Pass to Rs 1,950 only if it is not learning; judge 22 Dec. Detail: Project doc `claude/ADS_CHANGE_LOG_PART2.md`.
3. `[FU-C12-APPLIED-CHAPTER-LIST]`, then `[FU-C12-LCP-8S]`, `[FU-INP-244]`.
4. Production-model Hinglish re-check of the tutor; Firestore TTL Serving check (`[FU-PARENT-REPORT-TTL]`); 13 Dec carry-overs; low tutor leftovers, now with `[FU-TUTOR-INSIDEMATH-LINEBREAK]`.

**Owner to-dos (remind):** AI Studio backup payment; Meta daily spend from Pallabi; two Class 12 test purchases; Resend plan; reCAPTCHA Enterprise check.

## 2026-12-16 (daily; covers 16 Dec merges, written 16 Dec IST) - trunk #2147 to #2153 (trunk `11588409`)

*(The owner items of every block below stand.)* Trunk at writing: **`11588409`** (`#2153`).

1. **Applied Maths (241) chapter list** (`[FU-C12-APPLIED-CHAPTER-LIST]`): check the 30 chapter-test names against the 241 syllabus.
2. **Ads:** 17 Dec judge of the 10 Dec changes incl. the Gulf stop rule; Class 12 campaign at Rs 8k (Rs 1,069 after day one); Bengaluru untouched until 22 Dec. Detail: Project doc `claude/ADS_CHANGE_LOG_PART2.md`.
3. `[FU-C12-LCP-8S]`, `[FU-INP-244]`.
4. Production-model Hinglish re-check of the tutor.
5. **Ops:** Firestore TTL on `parentFullReports.expiresAt` shows Serving, then close `[FU-PARENT-REPORT-TTL]`.
6. 13 Dec carry-overs (light post-merge review of `#2126`, `#2128`; My results re-reads the whole sessionRecords collection per Progress visit).
7. Tutor leftovers (low): `[FU-TUTOR-EARLY-SEND-LOST]`, `[FU-TUTOR-RELOAD-PHONE]`, `[FU-TUTOR-PREVIEW-WORDING]`, `[FU-TUTOR-SET-FOCUS-STICKY]`.

**Owner to-dos (remind):** Google Ads funds Rs 27,179 on 16 Dec, about till Sat 19 Dec, and no 15 Dec payment is listed; AI Studio backup payment; two Class 12 test purchases; Meta test events with Pallabi; Resend plan; reCAPTCHA Enterprise check; repo back to private.

## 2026-12-15 (daily; covers 14 Dec and 15 Dec merges, written 15 Dec IST) - trunk #2140 to #2143 (trunk `002b6ea0`)

*(The owner items of every block below stand.)* Trunk at writing: **`002b6ea0`** (`#2143`).

1. **Confirm live = trunk** (`/version.json`), then the **owner live tutor check of `#2143`** (`[FU-TUTOR-LIVE-AUTOFIG]`): a plain ask shows the figure inline; a page-preview concept; the "See Fig. on NCERT p.N" link opens the reader at that page; NCERT Ch button opens at the concept page.
2. **Lighthouse follow-ups:** `[FU-C12-LCP-8S]` (Class 12 pages LCP about 8 s on mobile lab) and `[FU-INP-244]` (field INP 244 ms on `/`).
3. **Production-model Hinglish re-check** of the tutor (the `#2141` eval ran on the eval key); `[FU-TUTOR-PANEL-SIDE-HAI]` is a rare residual.
4. Then the 13 Dec list below: light post-merge review of `#2126` and `#2128`; My results re-reads the whole sessionRecords collection per Progress visit (CAPACITY_10K); other 13 Dec carry-overs.
5. **Ops:** confirm the Firestore TTL on `parentFullReports.expiresAt` shows Serving, then close `[FU-PARENT-REPORT-TTL]`.

**Owner to-dos (remind):** AI Studio backup payment (shared prepaid balance Rs 7,700.47 on 15 Dec; UPI-QR only); two Class 12 test purchases; Google Ads top-up (ads are off on Mondays and Fridays); Meta test events with Pallabi; Resend plan; reCAPTCHA Enterprise check in Firebase.

## 2026-12-14 (daily; covers 13 Dec and 14 Dec merges, written 14 Dec IST) - trunk #2118 to #2128, #2129 to #2130, #2132 to #2136, #2138 (trunk `8d127d95`)

*(The owner items of every block below stand.)* Trunk at writing: **`8d127d95`** (`#2138`).

1. **Confirm live = trunk** (`/version.json`), then the owner looks at Progress on phone and desktop, including a brand-new account (example preview, "Example - not your marks"), My results opening a sheet in-page, Share full report and the parent link `/r#t=...` opened signed out.
2. **`[FU-PERF3-TRIM-400]` (urgent):** entry chunk about 171.85 KB against 172,200; win back bytes before the next product PR that touches the entry.
3. **Lighthouse mobile re-run in a quiet window** (13 Dec baseline was CPU-contended: /check-improve 47, C12 standard test-series 54, /class-12/pricing 61, / 64).
4. **Tutor follow-ups** from `#2130` / `#2133`: stomata reply thin after the honest-panel rewrite; Hinglish untested in the tutor eval; old saved chats still show past figure-tag leaks.
5. **Light post-merge review** of `#2126` and `#2128` (merged without an independent review).
6. Carry over from 13 Dec: My results re-reads the whole sessionRecords collection per Progress visit (add to CAPACITY_10K); `#2118` Applied-page rescue card untested; `#2124` worksheet shows only weak topics also on this device's log; Chapter Test record with no topicKey falls back to /practice-hub; stale comment `MeProgressPage.tsx:1621`; "Me / Progress" in code comments; paused Ads campaigns still list Mon/Fri; earlier leftovers (`#2109`, `#2111`, `#2114`, `#2115` notes, staging cleanup, Applied Exam Trends page, C12 surfaces S2b-S6).
7. **Doctrine:** every Progress number must equal the sidebar MI card; every fix must hold for Science.

**Owner to-dos (remind):** two Class 12 test purchases (signed out on Applied then sign in with a different login; signed in on Standard; ideally one failed payment first); Google Ads top-up by Tue 15 Dec (Rs 16,676 at 13 Dec morning; ads are off on Mondays and Fridays); Meta test events with Pallabi; Resend plan; AI Studio backup payment; reCAPTCHA Enterprise check in Firebase.

## 2026-12-13 (daily; covers IST merges 12 Dec 09:46 to 13 Dec 05:55, i.e. 12 Dec 04:16 UTC to 13 Dec 00:25 UTC; written 13 Dec IST) - trunk #2074 to #2076, #2089, #2091, #2093, #2095, #2099, #2100, #2103, #2104, #2109, #2112 - dev/class12 #2072, #2078 to #2082, #2084 to #2088, #2090, #2092, #2094, #2096, #2101, #2102, #2105 to #2108, #2110, #2111, #2113 to #2116 (all in trunk via #2112)

*(The owner items of every block below stand.)* Trunk at writing: **`353fd6d2`** (`#2112`, Class 12 launch).

1. **Landing strip: verify live and close** (`[FU-C12-STRIP-LIVE-VERIFY]`). This was the owner's requested FIRST task; it shipped at launch (`#2114`, `#2116`, `VITE_C12_LANDING_STRIP=1`; entry 170,737 gz, 440 B under budget). Check on www.lazytopper.com, phone and laptop: the exact text "New · Class 12 Maths Test Series — Standard (041) & Applied (241)", the tap lands on `/class-12/pricing`, both Buy buttons open checkout. Then close it.
2. **Ad rank and page speed of every page** (owner 13 Dec 04:03; `[FU-AD-RANK-PAGE-SPEED]`): measure a baseline first (no change before the numbers).
3. **Indexing** (`[FU-C12-INDEXING-SUBMIT]`): request indexing in Google Search Console and Bing Webmaster for `/class-12`, `/class-12/maths`, `/class-12/maths/standard/test-series`, `/class-12/maths/applied/test-series`, `/class-12/maths/standard/exam-trends`, `/class-12/pricing`. searchPing / IndexNow miss these (they are only in the built sitemap).
4. **LLM visibility** (`[FU-C12-LLM-VISIBILITY]`): prerendered body text for the 6 Class 12 pages; an Applied Maths (241) guide page from real research; llms.txt R2 (the Class 10 Test Series line still says 2 checks per paper) and R1 (Exam Trends exists only for Standard); outside mentions.
5. **Smaller launch follow-ups:** `[FU-C12-OG-IMAGE]`; `[FU-C12-STALE-COMMENTS-2116]`; `[FU-ENV-OPTIONAL-CHAIN-REST]`; `[FU-PRICING-C12-LINE-390]`.
6. **Review notes to work through:** `[FU-CHECKS-POLICY-NOTES-2109]`, `[FU-C12-CHECKS-NOTES-2111]`, `[FU-C12-ANNOUNCE-NOTES-2114]`, `[FU-C12-SEO-NOTES-2115]`, `[FU-C12-SERVER-FREE-CHECK-FLAG-OFF]`, `[FU-GRADER-FAC-FALSE-KEY-MATCH]`.
7. **Owner:** a real purchase of a Class 12 pack (`[FU-C12-OWNER-PURCHASE-TEST]`); the `#2103` Android Facebook-app check; `#2076` and `#2109` live verifies.
8. **Cleanup** (`[FU-C12-STAGING-CLEANUP]`): staging-only settings, the branch `lane/c12-staging-run`, stale worktrees.
9. **Carried Class 12 items:** the serving prerequisites and surfaces of the 2026-12-12 block stand where the Test Series did not settle them (`[FU-C12-SURFACES-S2B-S6]` for practice, worksheets, Answer Checker; `[FU-C12-AMATH-TRENDS-PAGE]`; `[FU-C12-VERIFY-LATEX]` re-check against `#2101`'s `verify.cjs` change).

## 2026-12-12 (daily; covers IST merges 10 Dec 17:27 to 12 Dec 01:40, i.e. 10 Dec 11:57 UTC to 11 Dec 20:10 UTC; written 12 Dec IST) - #2013 to #2066 - #2068 to #2071

*(The owner items of every block below stand.)* Trunk at writing: **`fb1ab40c`** (`#2071`).

1. **`#2072` C12-AMATH-AUTHORED-2** (draft): finish the round-2 fixes and the last 4 Applied chapters, content review, then merge [coordinator].
2. **Owner live check of `/class-12`** signed in as a Class 10 student: picker, Maths paper chooser, Standard Exam Trends, the coming-soon pages, and that Class 10 is unchanged (`[FU-C12-OWNER-LIVE-CHECK]`).
3. **Before any Class 12 row is served:** `[FU-C12-VERIFY-LATEX]` (grading change, independent Opus review), `[FU-C12-MATHTEXT-6]`, `[FU-C12-FIGURE-SPECS]`, `[FU-C12-CHALLENGE-LEAK]`, `[FU-C12-MOCK-ONE-PER-FAMILY]`, `[FU-C12-COMPETENCY-VERIFIED]`.
4. **Next surfaces (in plan order):** Applied Exam Trends (`[FU-C12-AMATH-TRENDS-PAGE]`), then S2b-S6+ (`[FU-C12-SURFACES-S2B-S6]`): practice, worksheets, tests, mocks, Answer Checker, grader curriculum, Firestore `classData/12`, `classPasses`, the two passes, the 3-day trial, the cost meter.
5. **Parity and bank work:** `[FU-C12-PALETTE-GRADE12]`, `[FU-C12-PARITY-NITS]`, `[FU-C12-AMATH-CURRICULUM]`, `[FU-C12-AMATH-SOLVETIME-INDEX]`, `[FU-C12-SOLVETIME-UI]`, `[FU-C12-STD-DRILLS-CHALLENGE]`, `[FU-C12-SCOUT-V04]`.
6. **CI:** `[FU-CLOCK-RUN-2067]` (nightly full clock run failed on `cf00b572`).
7. **Owner live checks still open from this window:** `#2014` install the app on an Android phone; `#2017` Quick Practice + Chapter Test + MI card on Home.

## 2026-12-10 (daily; covers IST merges 3 Dec 19:38 to 10 Dec 16:17; written 10 Dec evening IST) - #1971 - #1972 - #1981 to #2011

*(The owner items of every block below stand.)* Trunk at writing: **`9e2df08c`** (`#2011`).

1. **`DURABLE-CI-2` (`[FU-DURABLE-CI-2]`):** Quick Practice and Important Questions cloud-saved records (needs a `quick-practice` plan kind and Important Questions wiring); a server-side per-record guard for the "different photo waits" rule; result-card repair of pre-`#2010` records on any device; the nits listed in the follow-up.
2. **`C10-FREEZE-1`:** Class 10 freeze tests, in flight on `lane/c10-freeze-1` (owner approved 10 Dec [owner]); then the Class 12 Maths pilot, Phase 1.
3. **Owner live checks still open [coordinator]:**
   - Phone download of a new graded PDF: sharpness and the first-download wait.
   - Full Mock missing-page upload: only the listed questions are graded and "Checks left" drops by one.
   - Grade with the network cut as the result lands, then reopen: MI counts once.
   - Lock the phone mid-intake for more than 15 minutes, open the laptop, unlock the phone: MI counts once.
   - Practice hub default subject.
   - Answer Checker mixed Maths + History paper charge.
4. **Standing:** `[FU-CAPACITY-10K]` (scaling plan, deferred but must not be missed; Project doc `claude/CAPACITY_10K_2026-12-09.md`); owner to delete the merged branch `lane/durable-ci-1` (`[FU-LANE-BRANCH-DURABLE-CI-1]`).


## 2026-12-03b (daily, second block; covers IST merges 3 Dec 18:05 to 19:31; written 3 Dec night IST) - #1968 - #1969 - #1970

*(The owner items of every block below stand.)* Trunk at writing: **`a401a4b1`** (`#1970`).

1. **Sales:** still no purchase since 29 Nov 15:14; 0 orders on 3 Dec. Razorpay: 0 payment attempts since 30 Nov 11:13; 24 of the latest 25 orders have 0 attempts; the 5 failures 26-30 Nov were all UPI "Customer - Payment Timed Out". GA4 23 Nov-3 Dec: 153 Buy taps -> sheet shown 136 -> 47 closed it -> ~80 left with the sheet open. The parent hand-off now sits beside Pay (`#1968`/`#1969`); judge `parent_forward_*` with surfaces `bp_beside_pay` / `pack_beside_pay` and `paywall_action {ask, beside_pay}` from ~5 Dec.
2. **Traffic is the bigger lever:** Meta back on (owner asks Pallabi); YouTube Students Rs 1,000/day from 3 Dec; PDF Packs held at Rs 7,000. See `claude/ADS_CHANGE_LOG.md`.
3. **Owner answers owed:** keep "Shaped by 2,000+ students" (`#1970` extra heading)? legacy 3-column compare table Board Pass "practise on paper" -> "CBQ books"? /pricing description wording (replaced an OR-P7 owner-pinned sentence).
4. **`[FU-SELL-AUDIT-REST]`:** remaining audit items (bottom nav for signed-out visitors, sticky Pay bar on /board-pass, sample pages without a solution, Razorpay logo, /contact address + GSTIN, one name per product, parent landing for forwarded links, FAQ "many" vs "every" solution).

## 2026-12-03 (daily; covers IST merges 3 Dec 09:24 to 10:51; written 3 Dec evening IST) - #1965 - #1966

*(The owner items of every block below stand.)* Trunk at writing: **`c3ce4082`** (`#1966`).

1. **Sales (owner + cofounder):** last purchase 29 Nov. Sessions fell from about 1,070/day (26-29 Nov) to about 425/day (1-2 Dec): Meta paid social 354 -> 4/day, YouTube 315 -> 124, Google search ads 266 -> 128. Of 50 orders from 28 Nov night to 3 Dec, 2 were paid, none from ads; 19 came from Instagram / Facebook in-app browsers. Owner decisions pending: Meta back on (Pallabi), YouTube Students back to Rs 1,500/day, Razorpay failure reasons (owner reads the dashboard). See Project doc `claude/ADS_CHANGE_LOG.md`.
2. **`[FU-FREE-TRACK-LIVE]`:** after a real tap, GA4 Realtime shows `free_pdf_download`, `free_signin_tap`, `free_signin_return` with their parameters.
3. **`[FU-NOTES-OFF-PAGE1]`:** notes pages just off page 1 (Our Environment position 8, Electricity 13, Heredity 17) and /notes/real-numbers, /notes/metals-and-non-metals "Crawled - currently not indexed"; needs a spec + the notes validator + the owner's pedagogy check.
4. **Judge ~17 Dec:** `#1965` CBQ click-through in GSC.

## 2026-12-02 (daily; covers IST merges 1 Dec 23:01 to 2 Dec 20:33; written 2 Dec night IST) - #1959 - #1961 - #1962 - #1963

*(The owner items of every block below stand.)* Trunk at writing: **`54e9557d`** (`#1963`).

1. **Live checks (owner, phone):** the sample-pack sign-in round trip on /packs (signed out: tap "Free sample pack", sign in, back on /packs the link says ready, download) and the All Maths PYQs link on /free-study-material-class-10 (`[FU-FREE-SIGNIN-LIVE]`).
2. **Spot-check (owner):** two chapter PYQ files, especially the 2018-22 questions (`[FU-PYQ-2018-22-SPOTCHECK]`).
3. **`[FU-PERF3-TRIM-400]`:** now +550 B gz to win back (FREE-DL-1 added 150).
4. **More 2018-22 coverage:** 231 Maths transcriptions went to needs-human and figure questions were left out (`[FU-PYQ-2018-22-REST]`).


## 2026-12-01 (daily; covers IST merges 1 Dec 18:15 to 22:26, i.e. 12:45 to 16:56 UTC 1 Dec; written 1 Dec night IST) - #1952 - #1954 - #1950 - #1953 - #1957 - #1951 - #1955 - #1956 - #1958 - #1949

*(The owner items of every block below stand.)* Trunk at writing: **`6874c792`** (`#1949`) [git: `git ls-remote origin base/approved-thru-437`].

1. **PDF-FEEDBACK-2** (in flight): the stale error line on SurfaceHistory / PracticePage, the duplicate error line in WorksheetGradePanel, e2e controls, desktop copy (`[FU-PDF-FEEDBACK-2]`).
2. **iPhone live check:** a long Full Mock graded sheet (38 questions) downloaded on an iPhone; every page has its questions (`[FU-PDF-IPHONE-LONG-SHEET]`).
3. **`[FU-PERF3-TRIM-400]`:** win back the +400 B gz. Entry headroom is now about 100 B, so any entry growth fails CI until this lands.
4. **Dependabot `#1948`:** parked as draft; rebase on trunk and re-review before it is made ready (`[FU-DEPENDABOT-1948-PARKED]`).
5. **Dated checks:** **7-14 Dec** Quality Score re-read; **about 15 Dec** judge the geo tests [coordinator].
6. Owner decisions owed: the duplicate Full-Length Test 1 record on one student's account (`[FU-DUP-FM-RECORD-1DEC]`).


## 2026-11-30b (daily, second block; covers IST merges 30 Nov 19:00 to 22:00, i.e. 13:30 to 16:30 UTC 30 Nov; written 30 Nov night IST) - #1940 - #1941 - #1942 - #1944 - #1943 - #1945 - #1946

*(The owner items of every block below stand.)* Trunk at writing: **`3b751ee1`** (`#1946`).

1. **With the owner at the laptop:** Kindle Create, then KDP upload of the two Crash Course 2027 books (₹249, DRM on, no Select, sources page included). Add Kindle link pages inside the two CBQ books and re-upload them. Put the 5 tagged buying-page links in the bios or pinned posts of WhatsApp, Discord, Instagram, Facebook, X and LinkedIn.
2. Recheck Tracxn. When its public page is live, add it to `SAME_AS`, `index.html` and the guard, as in `#1946`.
3. Fix the F6S software-listing plan label, which is cut off at "one-t". Retry DIKSHA.
4. Watch the 1 Dec 07:30 IST Telegram post and its 07:41 WhatsApp/Discord copy.

## 2026-11-29/30 (daily; covers IST merges 29 Nov 06:41 to 30 Nov 18:15, i.e. 01:11 UTC 29 Nov to 12:45 UTC 30 Nov; written 30 Nov evening IST) - #1928 - #1931 - #1936 - #1935 - #1937 - #1938

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`0d6be7e8`** (`#1938`) [git: `git ls-remote origin base/approved-thru-437`].

- **Done since the last block:** `#1928` (Crash Course 2027 on the site) and `#1931` (Board Pass holders get both CBQ books) are merged; `#1936` fixed trunk's red signed-in e2e (trial badge); `#1935`, `#1937`, `#1938` moved the SEO landing pages, the /packs and /cbq-packs copy and the free Science sample.
- **Owner, still open [owner]:** the earlier list stands (GitHub repo back to PRIVATE; Resend paid plan; Vercel 2FA; AI Studio backup card; GoDaddy auto-renew; disable the two 1 Dec scheduled tasks). The CBQ bonus-book PDFs and the 29 Crash Course files must exist under `packs/bonus/` and `packs/bonus/cc27/` for the download rows to show: confirm they are uploaded [owner].
- **Next lane, in order [coordinator]:** (1) the ad-rank work the owner set on 30 Nov 16:09 IST: re-read the Google Ads landing-page experience in 3-7 days for the keywords whose pages changed (`#1935`, `#1937`); the remaining "Below average" pages are the next copy / speed lane; (2) `[FU-SEO-ISLAND-IDLE-TBT]` (/sample-paper-class-10 and /class-10-crash-course-2027 lost performance score on idle-upgrade TBT); (3) live downloads for `#1928` / `#1931`; (4) `[FU-28-29NOV-LIVE-VERIFIES]` (the 3-day trial after the 30 Nov cutover first).
- **Search Console [owner; coordinator]:** watch the ten pages whose indexing was requested on 30 Nov; look into `[FU-NOTES-REAL-NUMBERS-NOT-INDEXED]` and `[FU-CBQ-MERCHANT-LISTING-INVALID]`.
- **Visibility [coordinator]:** `[FU-LLM-VISIBILITY-GAPS]`: LazyTopper is absent from LLM answers on CBQ, sample-paper, handwritten-check and crash-course questions.
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; CLAUDE.md section 5 still says "7-day trial" (`[FU-TRIAL-3DAY-CLAUDEMD]`).


## 2026-11-28/29 (daily; covers IST merges 28 Nov 15:57 to 29 Nov 00:34, i.e. 10:27 to 19:04 UTC 28 Nov; written 29 Nov early morning IST) - #1833 - #1920 - #1919 - #1921 - #1922 - #1924 - #1923 - #1925 - #1927 - #1926 - #1929

*(The owner items of every block below stand, except where this block narrows or cancels them.)* Trunk at writing: **`cfa18a88`** (`#1929`) [git: `git ls-remote origin base/approved-thru-437`].

- **CANCELLED:** the 1 Dec price switch and every "update on 1 Dec" item that depended on it (`#1921`, owner ruling 28 Nov 18:44 IST). The owner to **disable the two 1 Dec scheduled tasks** [owner]; also check any ad text that says "till 30 Nov" (Rs 999 + GST) [owner; coordinator].
- **Owner, still open [owner]:** set the GitHub repo back to PRIVATE; Resend paid plan; Vercel 2FA; AI Studio backup payment card; GoDaddy auto-renew; upload the two CBQ bonus-book PDFs; upload the 29 Crash Course files to `packs/bonus/cc27/` once the reviewed content is final.
- **Next lane, in order [coordinator]:** (1) `#1928` CC27-SITE-1 once the independent page-by-page review (Maths, Biology, Chemistry + Physics) passes and the owner has uploaded the files; (2) live verifies of `#1925` (sign up a new account after the 30 Nov 00:00 IST cutover: 3 days left, "day 1 of 3"; an existing trial keeps its date), `#1919`, `#1923`, `#1926`, `#1929` (`[FU-28-29NOV-LIVE-VERIFIES]`); (3) switch `GRADING_SINGLE_JOBS=1` on Railway ONLY after a live check on Answer Checker single typed + photo AND a second surface (CLAUDE.md section 4a).
- **Switches [owner]:** `PASS_START_EMAIL_ENABLED` stays OFF until the Home card is seen live and one email dry run is read.
- **Google Ads [owner; coordinator]:** make no learning-restarting change; apply the learning-cap rule (cut the budget 40 percent when 7-day cost is at least Rs 20,000 with 0 conversions, floor Rs 500), Board Pass excluded until 30 Nov; add the parent Board Pass RSA on the morning of 29 Nov; widen the purchase campaigns to 8 AM-midnight around 14 Dec (schools close).
- **Watch:** `[grade-timing]` single-check 504s; Razorpay attempts; admin Browser chip on unpaid orders (`#1919`); trial counts after the 30 Nov cutover.
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; CLAUDE.md section 5 still says "7-day trial" and needs an owner-approved docs change (`[FU-TRIAL-3DAY-CLAUDEMD]`).


## 2026-11-26/28 (daily; covers IST merges 26 Nov 18:17 to 28 Nov 15:36, i.e. 12:47 UTC 26 Nov to 10:06 UTC 28 Nov; written 28 Nov afternoon IST) - #1892 - #1893 - #1894 - #1895 - #1896 - #1897 - #1898 - #1899 - #1900 - #1903 - #1904 - #1905 - #1913 - #1908 - #1909 - #1911 - #1910 - #1912 - #1914 - #1915 - #1916 - #1917

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`3dc6782c`** (`#1917`) [git: `git ls-remote origin base/approved-thru-437`].

- **Owner, FIRST: set the GitHub repo back to PRIVATE** (made public 28 Nov 12:22 IST so PRs could merge) [owner].
- **Owner decisions pending [owner]:** (1) Google Ads budget (funds run out about 29 Nov; PDF Packs bidding changed repeatedly 24-26 Nov, budget moved to non-selling campaigns); (2) the Meta / Instagram in-app payment fix (proposed, NOT started; in-app checkout 0 paid) `[FU-META-INAPP-CHECKOUT]`; (3) the 142-row objective bank cleanup (optional; needs authorisation for `src/data/**`) `[FU-OBJ-STEPMARK-BANK-142]`; (4) upload the two bonus-book PDFs (`packs/bonus/cbq-maths-complete-book.pdf`, `packs/bonus/cbq-science-complete-book.pdf`, bucket `lazzyy-topper.firebasestorage.app`) or the `#1905` row stays hidden; (5) crash-course 1 Dec CBQ / PDF pack prices; (6) the ledger-hold rulings (Test Series 18 papers; 436 hold rows) `[FU-LEDGER-HOLD-RULINGS]`; (7) the PIN campaign 24551143193 inside the 1 Dec ads task.
- **Owner to-dos [owner]:** Resend paid plan before 29 Nov; GitHub bill by 30 Nov; Vercel 2FA; AI Studio backup payment; GoDaddy auto-renew.
- **Live verify owed (owner / coordinator):** a real downloaded pack answer key after the `#1916` re-render (check: Chemical Reactions Section A key shows options, one "1 mark" chip, one-line header; a 3-mark Maths key still shows step chips); `#1903` and `#1900` in a FRESH browser (signed out wall; free account's 3-a-week and the Download paywall card); `#1905` after the upload; `#1894` double tap on signed-in Board Pass, a pack and a top-up (exactly one order each; `topup_*` events appear in Vercel); `#1896`-`#1899` signed out on a phone (Take 1 test free, sit, submit, sign in, marked). See `[FU-26-28NOV-LIVE-VERIFIES]`.
- **In progress (cofounder):** `#1833` single-question grading as a job, refreshed onto trunk, flag `GRADING_SINGLE_JOBS` default OFF; do not merge or switch on without a live check on Answer Checker single AND a second surface (CLAUDE.md section 4a).
- **Watch:** `[grade-timing]` single-check p90 / max and any 504 at about 108 s (the case for `#1833`); Razorpay attempts; the admin AI cost card now that `#1893` logs a failed write.
- **Unchanged:** 1 Dec price switch and the earlier dated checks stand; review the PIN test campaign 30 Nov.
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; a builder runs the full vitest suite before pushing; `typecheck:test` now has a 6 GB heap (`#1913`).

## 2026-11-26 (daily, second part; covers IST merge 26 Nov 17:52, i.e. 12:22 UTC; written 26 Nov evening IST) - #1890

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`9b221f79`** (`#1890`) [git: `git ls-remote origin base/approved-thru-437`].

- **Done (owner):** the Vercel redeploy for `VITE_TOPUP_ENABLED=1` is done (with Railway `TOPUP_ENABLED=1`), so the top-up sheet is live. This removes the "finish Vercel verification / pending redeploy" item of the block below. Still owed: a live top-up on a test account (`#1884`).
- **Live verify owed (owner):** `#1890` (signed out, double-tap Pay -> one order in unpaid orders; dismiss, Pay again -> a fresh sheet). `#1889` on an Android Facebook/Instagram browser where the Chrome hop FAILS (the owner's 17:50 test hopped fine, so Copy payment link did not show). The earlier owed checks of the block below stand.
- **Next product lanes (cofounder):** `[FU-ORDER-DEDUP-SIGNED-IN]` (same double-tap pattern in `PassCheckout.tsx`, `PacksShop.tsx`, `topupBuy.ts`); `[FU-AICOST-SILENT-CATCH]` (error log or counter in the `aiCostDaily.cjs` `.catch`); `[FU-TOPUP-NO-ANALYTICS]` (a top-up event).
- **Watch:** Razorpay customer attempts (0 since `#1889` went live, 18:15 IST read); Visit quality card (26% quick-leave; meta 40%).
- **Unchanged:** set `LT_USD_INR` on Railway if Rs 88 is not the rate to use; review the PIN test campaign on 30 Nov; 1 Dec price switch and the earlier dated checks stand.
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; builders run the FULL vitest suite before pushing.

## 2026-11-26 (daily; covers IST merges 26 Nov 07:32 to 17:30, i.e. 02:02 to 12:00 UTC; written 26 Nov evening IST) - #1879 - #1881 - #1882 - #1884 - #1885 - #1886 - #1887 - #1883 - #1888 - #1889

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`661301f2`** (`#1889`) [git]. Open: `#1890` ORDER-DEDUP-1 (CI red: the PAY-HANG-1 tests; being fixed).

- **Owner, now:** finish the Vercel email-code verification so the pending redeploy of `VITE_TOPUP_ENABLED=1` can go out (Railway `TOPUP_ENABLED=1` is already set); then a live top-up on a test account (`#1884`).
- **Live verify owed (owner):** `#1889` on an Android Facebook/Instagram browser (does Copy payment link lead once the hop is stuck?); `#1885` and `#1888` (parent WhatsApp flow, guest and signed-in); `#1884` (top-up sheet, a TS-only owner sees no dead button); `#1882` (admin cost card shows today's row); `#1887` (admin quick-leave card shows rows).
- **Merge `#1890`** only on an explicit `quality-gate:success` on the PR head, after the PAY-HANG-1 test fix.
- **Set `LT_USD_INR` on Railway** if the Rs 88 default is not the rate to use (`[FU-COST-LT_USD_INR]`).
- **Ads:** review the PIN test campaign "Search | PDF Packs #2" on 30 Nov.
- **Dated:** 1 Dec price switch and the earlier dated checks stand.
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; builders run the FULL vitest suite before pushing.

## 2026-11-25/26 (daily, fourth part; covers IST merges 25 Nov 21:58 to 26 Nov 01:49, i.e. 16:28 to 20:19 UTC 25 Nov; written 26 Nov about 02:10 IST) - #1873 - #1874 - #1875 - #1876 - #1877

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`40c9cfca`** (`#1877`) [git].

- **Live verify owed:** on a TRIAL test account, an Answer Checker paper mark → the weekly count does not move; the 4th graded mark of one question is refused; one Test Series paper mark holds/commits a check (`[FU-MARK-ON-PHOTO-TRIAL-LIVE]`).
- **Watch from 26 Nov:** `[grade-timing]` `locate.ms` / `ok` (a slow locate on a SYNC grade can add up to ~10 s, `[FU-LOCATE-SYNC-SLOW]`); `outcomes` and `secondLook` (`[FU-LOOK2-REAL-RATE]`).
- **Owner decision:** a trial paper reopened > 24 h later and marked on the photo mints a new paper pass, as "Upload all pages again" does (`[FU-MARK-ON-PHOTO-REOPEN-PASS]`).
- **Process:** merge only on an explicit `quality-gate:success` on the PR head; builders run the FULL vitest suite before pushing.

## 2026-11-25 (daily, third part; covers 25 Nov IST merges 15:42 to 20:01 IST, i.e. 10:12 to 14:31 UTC 25 Nov; written 25 Nov about 20:40 IST) - #1867 - #1868 - #1869 - #1870 - #1871

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`6d9ab1e8`** (`#1871`) [git].

- **In build (cofounder):** MARK-ON-PHOTO-1 PR-1 (Answer Checker: "Mark it on your photo" on not-found / wrong-question rows; independent review running), then PR-2 for Chapter Test, Full Mock and Worksheet (`[FU-MARK-ON-PHOTO-BANK]`).
- **Live verify owed:** the second look on one bank surface (`[FU-LOOK2-BANK-LIVE]`); the earlier owed checks stand (`#1862`, `#1863`, `#1864`, `#1865`, `[FU-1840-FM-LIVE]`).
- **Watch from 26 Nov:** `[grade-timing]` `outcomes` and `secondLook` on real papers (`[FU-LOOK2-REAL-RATE]`).
- **Owner:** fair use for "Mark it on your photo" stays an ordinary check unless he rules otherwise (`[FU-MARK-ON-PHOTO-FAIRUSE]`).

## 2026-11-25 (daily, second part; covers 25 Nov IST merges 13:16 to 13:30 IST; written 25 Nov about 13:40 IST) - #1862 - #1864 - #1865 - #1863

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`ec5ba0e7`** (`#1863`) [git, `git fetch origin base/approved-thru-437`]; live `version.json` = `eeac414f` when last read (13:35 IST; `#1863` is server-only, Railway).

- **Live checks owed:** `#1862` (a Full Mock one-answer series sheet shows "This check wasn't counted" within about 8 s); `#1863` (Answer Checker typed question + one structured surface); `#1864` avatar and `#1865` night door on desktop; `[FU-1840-FM-LIVE]`.
- **Entry chunk headroom is now about 6.5 KB gz** (`#1865`); `[FU-PERF3-HEADROOM]` is closed. Keep measuring raw bytes on a production-flag build.
- **Next lanes:** `[FU-UI-E2E-PHASE2-PAGES]`; then propose `ui-e2e` as a required check after clean days counted from `#1865` (its failures on 25 Nov were the gz budget, now fixed).
- **Owner (asked 13:35):** add the Test Series ad lines to the 1 Dec 10:12 ads task? Re-run or inspect the school-outreach run that ended in 4 s at 11:50?

## 2026-11-25 (daily; covers 25 Nov IST merges 07:24 and 07:33 IST, i.e. 01:54 and 02:03 UTC 25 Nov; written 25 Nov about 12:30 IST) - #1858 - #1859

*(The owner items of every block below stand, except where this block narrows them. Source: `claude/HANDOFF_COFOUNDER_SESSION_2026-11-25.md` and its addendum [coordinator].)* Trunk at writing: **`32ba8d0b`** (`#1859`) [git, re-derived with `git ls-remote origin base/approved-thru-437`]; live `version.json` = `32ba8d0b` [live].

- **Done [git]:** `#1858` FAQ-WHY-BOTH-1 and `#1859` TS-NAV-2 merged; neither changes grading behaviour. **The repo is private** (done; no owner action left for it).
- **Next product lanes, in order:** `[FU-FM-UNCOUNTED-NOTE]` (Full Mock "This check wasn't counted", copy only), then `[FU-PERF3-HEADROOM]` (free entry-chunk headroom BEFORE any more entry-touching work), then `[FU-UI-E2E-PHASE2-PAGES]` on the `#1856` harness, then propose `ui-e2e` as a required check (`[FU-UI-E2E-REQUIRED-CHECK]`).
- **Live checks owed:** `[FU-1840-FM-LIVE]` (Full Mock (a) and (d)); TS-NAV-2 picker arrows on a real iPhone (owner's phone); the signed-out parent forward on a real phone (needs a real payment: owner decides).
- **Owner actions:** Meta Test Events, then remove `META_TEST_EVENT_CODE` (`[FU-META-TEST-EVENT-CODE-REMOVE]`); "Require this computer" on the school-outreach task (`[FU-OUTREACH-TASK-NO-COMPUTER]`); GitHub bill by 30 Nov (`[FU-GITHUB-BILL]`).
- **Dated:** Thu 26 Nov evening ads review (PDF Packs, Test Series) on Razorpay sales, nothing changed without the owner's words; 1 Dec price switch, re-captures and ad copy (scheduled tasks), and parent messages/emails flipping at 00:00 IST.

## 2026-11-24 (daily; covers 24-25 Nov IST: merges 14:39 IST 24 Nov to 06:22 IST 25 Nov, i.e. 09:09 UTC 24 Nov to 00:52 UTC 25 Nov; written 24 Nov, updated about 23:05 IST 24 Nov and about 06:30 IST 25 Nov) - #1846 - #1847 - #1848 - #1849 - #1850 - #1811 - #1816 - #1819 - #1854 - #1852 - #1856 - #1855 - #1853 - #1857

*(The owner items of every block below stand, except where this block narrows them. Source: `claude/HANDOFF_COFOUNDER_SESSION_2026-11-24.md` and the coordinator's messages from this session [coordinator].)* Trunk at writing: **`2d851629`** [git]. **Trunk at the 25 Nov update: `0ae599c7`** [git].

- **25 Nov update, read first [coordinator unless marked]:**
  - **Done [git]:** six more PRs merged: `#1854` FAIRUSE-TS-OWNER-1, `#1852` TS-PARENT-FORWARD-1, `#1856` UI-E2E-2-SIGNIN, `#1855` TS-PARENT-FORWARD-2 + FOUNDING-MSG-PRICE-1, `#1853` PRICING-CTA-UP-1, `#1857` FOUNDING-MSG-PRICE-2. None changes grading behaviour. The "Lanes in build tonight" below are therefore merged.
  - **Repo to go PRIVATE** after tonight's PRs; the owner types the GitHub code. **Pay the overdue GitHub bill by 30 Nov**; private repos consume Actions minutes (`[FU-GITHUB-BILL]`).
  - **Entry budget about 16 B:** a new entry export alias alone added 6 B and failed CI. Any PR touching entry-chunk imports compares raw entry bytes with trunk on a production-flag build (`[FU-PERF3-HEADROOM]`).
  - **Next small product lanes:** the Full Mock "This check wasn't counted" note (`[FU-FM-UNCOUNTED-NOTE]`, copy only); the parent page heading says "Pack" for the Test Series (`[FU-TS-PARENT-HEADING]`); Phase 2 UI-test page coverage on the new signed-in harness.
  - **Live check owed:** `#1840` (a) and (d) on a Full Mock (`[FU-1840-FM-LIVE]`).
  - **Owner actions:** Meta Test Events, then remove `META_TEST_EVENT_CODE` from Railway (`[FU-META-TEST-EVENT-CODE-REMOVE]`); turn on "Require this computer" for the school-outreach task (`[FU-OUTREACH-TASK-NO-COMPUTER]`).
  - **Do not rebuild:** CBQ-WA-OPTIN-1 is dropped (/cbq-packs already has the WhatsApp box in its buy pop-up). No sign-in before payment in any path (DECISION_LOG 2026-11-24 ruling 10). Until 30 Nov, no new message names a founding amount without its date (ruling 12).
- **Done [git]:** the eight PRs in CURRENT_STATE merged (`#1846` to `#1850`, then the Meta set `#1811`, `#1816`, `#1819` tonight, as the owner ruled). None changes grading behaviour.
- **Meta, finish tonight or next session [coordinator]:** the owner and Pallabi run Meta Test Events (one Board Pass order plus one pack order, expecting one deduplicated InitiateCheckout each). **Then remove `META_TEST_EVENT_CODE` from Railway.** Do NOT touch the 6 ad sets on InitiateCheckout. If a pack Purchase must be turned off, flip `VITE_META_PACK_AS_PURCHASE_DISABLED` (Vercel) and `META_PACK_AS_PURCHASE_DISABLED` (Railway) TOGETHER.
- **Entry budget, 34 B left [coordinator]:** after `#1819` the entry chunk is 170,593 of 170,627 gz. Any PR that adds to the entry chunk needs a budget decision first; measure the production-flag build (`[FU-PERF3-HEADROOM-34B]`).
- **Lanes in build tonight [coordinator]:**
  - TS-PARENT-FORWARD-1: the Test Series checkout keeps Buy and adds "Forward link to parents" (owner ruling; DECISION_LOG 2026-11-24 ruling 2). Its pre-flight found the parent message and landing called the Test Series "printable PDFs"; corrected to "board-pattern tests I can take online or print", because series owners can download and print papers (18 Nov ruling). Money path: independent review and kill switch. `[FU-TS-CHECKOUT-BOTH-OPTIONS]`.
  - PRICING-CTA-UP-1: /pricing price and Buy moved up on every card, and an honest sticky-bar price for Test Series owners (accepted by the owner at 22:20).
  - Owner wants slimmer /pricing card faces (USPs only, each card clickable to its page). An independent UX review is running; no build until it reports.
- **UI tests Phase 2 [coordinator]:** the preview/test-only sign-in spec is written (Firebase emulator in the CI build, no server change). **Waiting for the owner's OK.** `[FU-UI-E2E-PHASE2-TEST-SIGNIN]`. Make `ui-e2e` a required check after clean days (`[FU-UI-E2E-REQUIRED-CHECK]`, already on the board).
- **Live checks still owed [coordinator]:** `#1840` on a **Full Mock** (the Chapter Test surface PASSED tonight on freelance.iitian, Real Numbers Chapter Test 1); STEPMARK-3; a second surface for `#1822` plus the Railway `[scheme-gen]` counters; the board estimate (`#1832`).
- **Closed tonight:** `login_abandon` at `google_redirect_started` is NOT a measurement bug; those events are marked `leave: "expected"` (`[FU-LOGIN-ABANDON-REDIRECT-STEP]`, CLOSED). Count real drop-off with `leave: "abandon"` only.
- **School outreach, not code [coordinator]:** batch 1 sent on 24 Nov: 49 metro CBSE schools, 2 bounced. Follow-ups on 1 Dec. **The scheduled task has no computer attached:** the owner's 22:08 manual run ended in about 1.5 min without touching the tracker. **The owner will fix it himself (desktop app, "Require this computer") before 25 Nov 11:37 IST**, the next batch. The emails link the booklet hosted by `#1849` / `#1850`.
- **Growth, not code [coordinator]:** startup and directory listings were made on 24 Nov; Crunchbase and Wellfound went into `sameAs` (`#1847`). Add F6S after it is approved, Tracxn, and Product Hunt after the launch (`[FU-SAMEAS-MORE-DIRECTORIES]`).
- **Google Ads [coordinator, handoff doc section 3]:** the **Thu 26 Nov evening review** judges Search | PDF Packs on Purchases only with tROAS 15% and ₹9,750/day, and Search | Test Series at ₹1,000/day on Purchases only. Changes and rulings: SESSION_LOG and DECISION_LOG. Ads still change only on the owner's words.
- **Dated checks [coordinator]:** tonight or next session Meta Test Events, then remove `META_TEST_EVENT_CODE`; Wed 25 Nov 11:37 IST outreach batch 2 (after the owner fixes the task) and the YouTube decision; Thu 26 Nov evening the Google Ads review; 30 Nov founding prices end; 1 Dec price switch and the school follow-ups.
- **Standing rules carried, unchanged [coordinator]:** no refunds, ever; check the AI Studio balance before any paid eval; ads change only on the owner's words; copy is "₹X + GST" with the total on the button, no "AI" or "answer key" in new copy, "7-day free trial", "Answer Checker"; never pay, never type passwords or codes; the product is live with paying students, so nothing may break, including purchase; grading quality must never decrease; never create worktrees on the owner's laptop.

## 2026-11-23 (daily; UTC day 23 Nov, written 24 Nov IST) - #1820 - #1821 - #1822 - #1830 - #1831 - #1824 - #1835 - #1823 - #1825 - #1826 - #1832 - #1838 - #1827 - #1836 - #1828 - #1829 - #1839 - #1834 - #1837 - #1841 - #1842 - #1840

*(The owner items of every block below stand, except where this block narrows them. Source: `claude/HANDOFF_COFOUNDER_SESSION_2026-11-23.md` [coordinator].)* Trunk at writing: **`91624151`** [git].

- **Done [git]:** the 22 PRs in CURRENT_STATE merged. **Standing merge permission (owner, 23 Nov 22:08): the coordinator no longer asks before merging.** This supersedes "ask me for merge permission" in the dispatch. Independent reviews for money, auth, entitlement or free-access PRs are still required first.
- **Owner to-dos, remind at the start of the session [coordinator]:**
  1. Make the repo private again (it was public for the 23 Nov session).
  2. Google Ads top-up by 24-25 Nov (funds were ₹69,261 on 23 Nov).
  3. Resend paid plan this month (the free 100/day is shared with sign-in codes and receipts; nudges hit the cap on 22 Nov).
  4. AI Studio: add a backup payment method and move the Eval / Default / POC projects off the shared prepaid billing account (balance ₹15,256 at 19:45 IST on 23 Nov, from about ₹18,405 that morning; the ledger under-counts the real bill by about 1.5-2x). Check the balance before any paid eval.
  5. Vercel two-factor sign-in; GoDaddy auto-renew (both open since 22 Nov).
  6. Pallabi: accept the Google Ads invite.
- **Live checks owed by the owner; nothing on the grading path is "done" without them [coordinator]:**
  - **`#1840` LIVE-FIX-1, on BOTH a Chapter Test and a Full Mock:** (a) a sheet with a page or two missing, under half the written answers missing: the missing questions show "Not attempted · 0" and the paper is graded X/80; (b) a sheet with most answers missing or unreadable: they stay "not marked yet", the paper stays partial, and the "This check wasn't counted" note shows; (c) "Upload all pages again", from both the live result and a reopened record; (d) after a normal check, "Checks left" drops to 1 of 2. Until both surfaces are run, `#1840` is PARTIAL (section 4a).
  - **STEPMARK-3 (`#1823` to `#1842`):** one graded Chapter Test from a changed chapter (carbon, control and coordination, magnetic effects, human eye, heredity, reproduction), plus one Worksheet or Quick Practice.
  - **`#1822` SCHEME-GEN-1:** a second surface. Answer Checker (own question) and Quick Practice were checked by the cofounder in the owner's Chrome on 23 Nov. Also read the Railway `[scheme-gen]` log line and the `scheme_gen.{ok,max_tokens,parse_fail,error}` counters.
  - **Board estimate (`#1832`):** needs an account with two fully graded same-subject full tests; not yet seen live.
- **Tue 24 Nov night, in this order [coordinator]:** (1) mark `#1811` META-IC-1 READY first (it was converted to draft on 23 Nov only so lane-overlap would let `#1835` merge), merge trunk in, re-run CI, merge; (2) `#1816` META-PURCHASE-UNIFY-1, after its follow-ups; (3) `#1819`, after a re-review of head `792004f6`. Then tell the owner so he can run Meta Test Events with Pallabi: one Board Pass order plus one pack order, expecting one deduplicated InitiateCheckout each. Do NOT touch the 6 ad sets on InitiateCheckout. The entry chunk must stay at or under 170,627 gz (169,251 after `#1837`). `[FU-TRUNK-RULESET-REQUIRED-CHECKS]` still means the ruleset will not catch a stale base.
- **Stays a draft on purpose:** `#1833` GRADE-SINGLE-JOB-1 (flag `GRADING_SINGLE_JOBS` default OFF; a safety net, not needed now).
- **Follow-ups to pick up, from the 23 Nov list (bodies in OPEN_QUESTIONS) [coordinator]:**
  - Money / entitlement, needs a spec, an independent review and a kill switch: `[FU-FAIRUSE-TS-OWNER-EXEMPT]` (server-side exemption first, then the client).
  - Grading, needs an eval and the owner's spend OK: `[FU-ADD-PAGE-MERGE-GRADES]`, `[FU-SCHEME-CP04-SUPPORT-VALUE]`, the scheme example's section 13 fix, an optional shorter-feedback eval (about ₹150).
  - Owner decision: the scheme cache version (bumping regenerates every cached scheme and costs money).
  - Content: `[FU-STEPMARK-26-FLAGGED]` (hand-fix 26 bank rows); then the "every question step-marked" copy can say "all but a few flagged questions" (`[FU-STEPMARK-REMAINING-1875]`).
  - Server: `[FU-SERVER-UNREADABLE-SHARE]`. Scoped owner grant needed: `[FU-DESKTOPSHELL-AVATAR-CONTRAST]` (DesktopShell.tsx is globally forbidden).
  - Low priority: `[FU-ISLIVEPACK-REFUND]`; the green guard's limit; ui-e2e housekeeping (make it a required check after a few clean days; keep `tests/e2e/buildEnv.json` in sync with Vercel prod `VITE_*` flags).
- **Carried from 22 Nov, still open [coordinator]:** INAPP-SIGNED-IN-HANDOFF ("Pay in Chrome" for signed-in buyers; spec first); `[FU-TS-UPGRADE-SIGNED-OUT]`; `[FU-NUDGE-BAD-PRODUCT]`; reviewer nits on `#1808`, `#1817`, `#1809`; CI flakes (TrialTutorSummary, guestPay 20 ms timer); laptop worktree cleanup (`C:\Projects\LT-worktrees\eval-type1`, then `git worktree prune`, the one git write allowed there); the 21 Nov queue (speed lane for ad landing pages, free MCQ pages, signed-out free-check phone test).
- **Ads, only on the owner's words [coordinator]:** Test Series ad visuals with the scorecard (product screenshots, no text overlays); Google Ads Test Series copy "marked step by step in minutes · first test free (marking included)"; the Meta brief for Pallabi. Ads review 24-25 Nov: Test Series on the ₹40 cap ("Limited by bid" to ₹60; back to Purchases after 5-10 sales), Board Pass ₹3,500/day, Purchases-only goals.
- **Dated checks:** Tue 24 Nov night Meta deploy; 24-25 Nov Google Ads top-up and ads review; Wed 25 Nov YouTube decision (₹1,500/day cap, sign-ups only; 23 Nov ₹877 / 191 clicks / 0 sign-ups); 30 Nov founding prices end; 1 Dec price switch (Board Pass ₹2,499 + GST, Test Series ₹1,499 + GST at ₹8 per test; prerender re-capture; ad copy; scheduled tasks exist); about 11 Dec GSC re-check of the free-MCQ pages; before 15 Feb 2027 the sale cutoff and the improvement-exam product.
- **Standing rules carried, unchanged [coordinator]:** no refunds, ever; check the AI Studio balance before any paid eval; ads change only on the owner's words; copy is "₹X + GST" with the total on the button, no "AI" or "answer key" in new copy, "7-day free trial", "Answer Checker"; never pay, never type passwords or codes; the product is live with paying students, so nothing may break, including purchase; grading quality must never decrease; never create worktrees on the owner's laptop.

## 2026-11-22b (first daily of UTC day 22 Nov; written 22 Nov about 18:15 IST) - #1810 - #1815 - #1813 - #1812 - #1814 - #1808 - #1817 - #1805 - #1809

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`883cb9ee`** [git].

- **Done [git]:** `#1810`, `#1815`, `#1813`, `#1812`, `#1814`, `#1808`, `#1817`, `#1805`, `#1809` merged (table in CURRENT_STATE).
- **Monday night 24 Nov, in this order [coordinator]:** merge `#1811` META-IC-1, then `#1816` META-PURCHASE-UNIFY-1. Both are approved. BEFORE merging, merge trunk into each again and re-run CI (`#1809` overlaps both; `#1811` is `dirty` on GitHub; `#1816` is still a DRAFT and must be marked ready; resolve `#1816` against `#1811` with the recipe in its PR body). After deploy: Meta Events Manager test events, one IC per order and one `Purchase` per pack sale. The ruleset will not catch a stale base: `[FU-TRUNK-RULESET-REQUIRED-CHECKS]`.
- **P0, unchanged:** `[FU-SCHEME-GEN-EMPTY]` (the model-written marking scheme comes back empty; keyless questions graded with no scheme). A GRADING lane; needs the owner's OK and the full golden bar.
- **Live checks owed:** `#1805` structured path (Worksheet, Chapter Test, Full Mock or multi-question Answer Checker; one `document`/PDF paper per its PR body). Until then `#1805` is PARTIAL (section 4a). `#1809` owner purchases (Test Series, a pack, Board Pass, For Parents; throttled phone and Instagram). The PR-listed checks for `#1810`/`#1815` (set env, read the boot line, set `TELEGRAM_ALERT_CHAT_ID`), `#1812` after the fix, `#1813`, `#1808` and `#1817` are not recorded as done.
- **Owner question:** `[FU-ADMIN-EMAIL-MASK-SCOPE]`: the "keep emails unmasked" ruling and `#1817` as merged disagree; say which admin list the ruling covers.
- **Owner purchase this month:** Resend paid plan (ruling 22 Nov; `[FU-RESEND-PAID-PLAN]`).
- **Do not retry** the rule (b) pronoun wording without a paid probe (`[FU-T1-RULE-B-PRONOUN]`).
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS.
- **Dated checks:** 24 Nov ads review (and the Meta merges); 25 Nov YouTube check; 30 Nov founding prices end; 1 Dec 00:00 IST price switch. Unchanged.

## 2026-11-22 (third daily of UTC day 21 Nov; written 22 Nov early morning IST) - #1799 - #1800 - #1801 - #1802 - #1803 - #1804 - #1806

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`6dc8620b`** [git].

- **Done [git]:** `#1799`, `#1800`, `#1801`, `#1802`, `#1803`, `#1804`, `#1806` merged (table in CURRENT_STATE). `#1805` (GRADER-TYPE-1) is an OPEN DRAFT, head `d6111132`, NOT merged.
- **In flight:** the paid golden eval for `#1805` on the owner's laptop (cap ₹4,000 total). Next: read its result; then a two-surface live verify before the owner merges. The owner's standing word: "once all the tasks are checked, verified, and results as expected, merge and make them live".
- **P0 (top priority):** `[FU-SCHEME-GEN-EMPTY]`. Live, the model-written marking scheme came back EMPTY for a keyless question (hashes match; the grade ran without a scheme after waiting about 7.7 s). Measure how often, then a GRADING lane to fix the generator call (hypothesis: `maxOutputTokens` 1800 on a thinking model). Needs the owner's OK and the full golden bar.
- **Owner live tests owed:** `[FU-PAYRETURN-LIVE-TEST]` (Instagram in-app: pay, return; cancel; reload; and a normal browser). The earlier owed tests stand (signed-out phone test of `#1793`; the ₹1,083 upgrade, a free account and a Test-Series-only account).
- **Owner decision owed:** `[FU-RESULT-LIST-BACKFILL]`, a yes to backfill `writtenGraded` on older records (dry run on the owner's own account first). `[FU-REPO-PRIVATE]`: the repository is public; decide whether it should be private.
- **Copy fix:** `[FU-FREECHECK-GRADE-ALL-COPY]` (the detection box says "to grade all 3" to signed-out users).
- **Dated checks:** 22 Nov Sign-ups v2 decision is due today; 24 Nov ads review; 25 Nov YouTube check; 30 Nov founding prices end; 1 Dec 00:00 IST price switch. Unchanged.
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS (bodies there).

## 2026-11-21b (second daily; UTC day 21 Nov, written 21 Nov evening) - #1795 - #1796 - #1797

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`c6faee85`** [git].

- **Done [git]:** `#1795`, `#1796`, `#1797` merged (table in CURRENT_STATE). No gaps. `[FU-REFUND-PAGE-TS-CBQ]` is CLOSED by `#1795` (the wording shipped).
- **Owner live tests still owed:** the signed-out phone test of `#1793` (`[FU-FREECHECK-ONEQ-SIGNEDOUT-LIVE]`); the ₹1,083 upgrade, a free account and a Test-Series-only account; the sale-cutoff and Improvement Exam Pass proposal.
- **Closed same day [coordinator]:** `[FU-YT-DANDIYA-ADCOPY-FREE]` (ad reworded, back in Google review), `[FU-YT-SHORT-2MIN-CLAIM]` (owner ruling: keep "Graded in 2 min"), `[FU-LAPTOP-UPLOAD-PARTS]` (folder deleted).
- **Ads (off-repo):** the new Demand Gen ad "Test Series Short - 1:47 AM Pre-boards (21 Nov)" now uses the revised Short `xriFjjp7acY` and was under Google review at writing; check the result. Add its and the Dandiya ad's "₹999 + GST till 30 Nov" text to the 1 Dec switch (`[FU-TS-ADS-PRICE-1DEC]`). 2 PDF Packs keywords would not pause (`[FU-ADS-PAUSE-2-PDFPACKS-KW]`).
- **Speed:** re-check PageSpeed /cbq-packs, /board-pass, /test-series after a few days; CrUX needs about 28 days; Quality Score re-check about 5 Dec. Optional: `[FU-CBQ-TBT-CHECKOUT-WARM]`; look at `[FU-BOARDPASS-1280-CLS]`.
- **Google review:** both Demand Gen ads (the Dandiya ad after its reword, and the new Short ad on the revised Short `xriFjjp7acY`) need their review results checked.
- **Dated checks:** unchanged (22 Nov Sign-ups v2 decision; 24 Nov ads review; 25 Nov YouTube check; 30 Nov founding prices end; 1 Dec 00:00 IST price switch).
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS (bodies there).

## 2026-11-21 (daily; UTC day 21 Nov, written 21 Nov) - #1792 - #1793

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`52eac50a`** [git].

- **Done [git]:** `#1792` and `#1793` merged (table in CURRENT_STATE). No gaps.
- **Owner live test owed (new):** the signed-out free check on a real phone in a private window with a multi-question upload. Expect 1 graded question, locked rows "questions 2-N", the pre-grade line, and after sign-up the restored card with "Mark the rest now". `[FU-FREECHECK-ONEQ-SIGNEDOUT-LIVE]`. `#1793` is PARTIAL until then (signed-in side verified).
- **Admin check after deploy:** /admin/students Source column shows "YouTube ad" for Demand Gen sign-ups and the Test Series and Board Pass campaign and ad-group names.
- **Owner to approve wording:** the Cancellation Policy (/legal/refund) does not name Test Series or CBQ Packs; draft lines for both and for the Test Series to Board Pass upgrade. `[FU-REFUND-PAGE-TS-CBQ]`
- **Ads (off-repo):** budgets ₹18,500/day across four campaigns; YouTube Dandiya Short re-enabled to /test-series and under Google review; check the review result. The 24 Nov ads review and 22 Nov Sign-ups v2 decision stand.
- **Dated checks:** unchanged from the 19 Nov block (22 Nov Sign-ups v2 decision; 24 Nov ads review; 25 Nov YouTube check; 30 Nov founding prices end; 1 Dec 00:00 IST price switch).
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS (bodies there).

## 2026-11-19 (daily; UTC day 19 Nov, written 20 Nov) - #1777 - #1789

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`d113a332`** [git].

- **Done [git]:** `#1777` to `#1789` merged (table in CURRENT_STATE). No gaps. Standing rule: merge green, reviewed PRs and report; nothing on the payment or grading path goes live without a real successful live run.
- **Owner live tests owed:** the ₹1,083 upgrade on a test account; a free account; a Test-Series-only account (graded Quick Practice Board Pass wall); the refund page wording; graded Trig and Circles step marks; the first real Test Series purchase at ₹1,179.
- **Ads:** a Test Series ads proposal. Sign-ups v2 stays on Purchases; decide about 22 Nov.
- **Product follow-ups queued:** the Test Series sale cutoff about 15 Feb 2027 and an Improvement Exam Pass (a Test Series sold after 28 Feb is expired at purchase); the free MCQ pages (28 /free-mcq-class-10/* and 12 /important-question-of-the-day/* crawled but not indexed; deepen to 15 to 25 MCQs); a grader test on real phone sheets (120 s tail, thinking tokens, implicit-cache miss on parallel chunks); server-side purchase conversion upload to Google Ads; /test-series title too long and no H1 in prerender (Bing); Science step-mark batches; /test-series parent FAQ and trim duplicated copy; a /pricing page-speed re-test; register the GA4 custom dimension `error_code` for `login_error`.
- **`#1789` test gaps:** tests for moveToOther, adminMerge, adminStudents and passGrant in the 18 to 28 Feb window; the `usageCredit.cjs:61` comment; confirm production `usageCredits` is empty. `premiumExtension.cjs:144` reads the raw `passEnd`. A `#1788` test keeping `from` in the URL.
- **Dated checks:** 22 Nov Sign-ups v2 decision; 24 Nov ads review; 25 Nov YouTube check; 30 Nov founding prices end (Test Series ₹999 to ₹1,499 + GST); 1 Dec 00:00 IST price switch (upgrade becomes ₹1,770; "₹6 per test" becomes ₹8). Earlier dated checks stand.
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS (bodies there).

## 2026-11-18 (daily; UTC day 18 Nov, written 19 Nov) - #1748 - #1768

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`2e2706a9`** [git].

- **Done [git]:** `#1748` to `#1768` merged (table in CURRENT_STATE). The Test Series Pack is LIVE for sale (`TS_PACK_DISABLED` removed 19 Nov about 02:00 IST). Standing rule: merge green, reviewed PRs and report; plus the new rule: nothing on the payment or grading path goes live without a real successful live run.
- **Owner live checks owed:** (1) pay the ₹1,083 Test Series to Board Pass upgrade as the owner account, then check the invoice and that `creditedToPass` is set on the entitlement; (2) confirm the first real Test Series purchase end to end (order, grant, receipt email, `/api/packs/mine`, pop-up cross-sell); (3) `#1763` a Bundle owner on a chapter test and a Mock Pack owner on a full mock; (4) `#1759` a Chapter Test MCQ loss then "Ask the tutor why I lost this mark", and a Quick Practice MCQ; (5) `#1749` an Android phone inside the Instagram browser; (6) `#1750` Meta Test events / GA4 DebugView once the env secrets are set.
- **FIRST item next session: grading speed WITH the quality rule.** Targets: Chapter Test about 1 minute or less, Full Mock under 2 minutes. Grading quality must never decrease. Plan: parallel chunks; progressive rows already exist via J1 `onPartSettled`. Also grading consistency (the same sheet scored 24.5 once and 23.5 another time on written answers).
- **Content:** about 1,875 B to E bank questions lack saved `solutionSteps`: generate them next session (the Test Series papers draw from the bank).
- **Ads:** Test Series ads are not made yet; CBQ sitelinks "solutions/solved" carry a disapproval risk and two CBQ ads are missing.
- **Product follow-ups queued:** the "(also Mock N in the printed Mock Pack)" overlap line at `FullMockPage.tsx:1735` (breaks the no-overlap rule); the full mock "awaiting sheet" banner after a graded mock; Q14 step label "✓ Incorrect multiplier"; PaidCrossSell host `bought` prop; no tutor button on MCQ-only results.
- **Dated checks:** 30 Nov founding offer ends; 1 Dec 00:00 IST prices switch (Board Pass ₹2,499, upgrade ₹1,770) and scheduled recaptures. Earlier dated checks stand.
- **Follow-ups opened today:** see OPEN_QUESTIONS_AND_FOLLOWUPS (bodies there).

## 2026-11-17 (daily; written 17 Nov) - #1737 - #1746

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`97c023bf`** [git].

- **Done [git]:** `#1737` to `#1746` merged (table in CURRENT_STATE). No grading change. Standing owner rule: merge green, reviewed PRs without asking and report afterwards.
- **FIRST item next session: ADS (on hold).** Judge the 10 to 16 Nov data (spend Rs 1,03,168; real orders 21 worth Rs 9,048; PDF Packs 14 purchases; YouTube 243 sign-ups, 0 purchases) and decide what restarts. Research first (see the ads handover).
- **Speed items, in the owner's order [coordinator]:** CLS on practice-hub, home and browse; then for-parents INP; then islands phase 2. /login LCP is DONE by `#1630`/`#1631` (judge it by the throttled run or Vercel real-user data, never one PSI run). Decide `[FU-PAINT-SHELL-TWO-WINDOW]` before 1 Dec.
- **Still open:** the Excellence Kit (not built); Meta CAPI; server-side GA4 (needs an API secret); the owner live tests (Rs 58 pack test; the "Source:" line on the next order); Discord email verification (owner); the 16 Nov `[FU-WEBHOOK-ASCII-DESCRIPTION]` and `[FU-OWNER-ANSWERS-16NOV]` stand except as narrowed in OPEN_QUESTIONS.
- **Owner answers now given [coordinator]:** WhatsApp follow-ups for non-buyers: yes. One sender number: yes. Both wait on Pallabi's IDs. Quora is deferred (Google sign-in left a greyed page).
- **No further freebie correction passes** (owner ruling); the free PDFs are traffic bait.
- **Dated checks:** 18 Nov YouTube review (scheduled task); 20 Nov behaviour re-run; 27 Nov end of the 14-day test; 30 Nov founding offer ends; 1 Dec 00:00 IST scheduled recaptures and the login/check-improve paint shells switch OFF until the recapture merges.
- **Follow-ups opened today:** `[FU-PAINT-SHELL-TWO-WINDOW]`, `[FU-FREE-PDF-NO-MORE-CORRECTION]`, `[FU-MCQ-PREVIEW-PSI-93]`, `[FU-LIVE-TESTS-17NOV]` (bodies in OPEN_QUESTIONS_AND_FOLLOWUPS).

## 2026-11-16 (daily; written 16 Nov) - #1733 - #1734

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`ef65acf3`** [git].

- **Done [gh]:** `#1733` (webhook signature variants) and `#1734` (/whatsapp and /telegram links, footer, sameAs) merged (table in CURRENT_STATE). No grading change.
- **CRITICAL next:** the Razorpay webhook still fails `bad_signature`; the cause is the non-ASCII checkout `description` (U+00B7, U+20B9). Propose the ASCII-only description fix to the owner (it touches checkout copy; his OK first), then Sonnet builder, Opus review, merge, and watch the next capture return 200 (`[FU-WEBHOOK-ASCII-DESCRIPTION]`).
- **Owner answers pending [coordinator]:** (a) WhatsApp follow-ups for students who did not buy (one after an unfinished checkout, one after a sample download; Marketing category, max 1 a day, 8 AM to 9 PM): yes or no; (b) one sender number for purchase and marketing messages; (c) daily IQ on the WhatsApp Channel: Claude posts, or the owner forwards the Telegram post; (d) the AI-content label on WhatsApp (recommended: none).
- **Not built:** the Boards 2027 Excellence Kit (no `kit` row live, no `free-resources-v2` release). The earlier lists stand (Meta CAPI, WhatsApp/SMS sender, speed lane /login then /practice-hub, the 13 Nov live tests).
- **Copy rule [owner]:** LazyTopper is "7-day free trial", never "free"; only downloads and freebies are "free".
- **Follow-ups opened today:** `[FU-WEBHOOK-ASCII-DESCRIPTION]`, `[FU-EXCELLENCE-KIT-NOT-BUILT]`, `[FU-OWNER-ANSWERS-16NOV]` (bodies in OPEN_QUESTIONS_AND_FOLLOWUPS).

## 2026-11-14 (daily; written 14 Nov) - #1726 - #1728

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`043d3f70`** [git].

- **Done [git]:** `#1727`, `#1726`, `#1728` merged (table in CURRENT_STATE). No grading change. The free MCQ banks are live (`free-resources-v1`, 27 PDFs, 3 ZIPs) and the live API checks passed [coordinator].
- **Owner live test owed [coordinator]:** on a phone, signed out, open /cbse/class-10#free and see the list; tap Download, sign in, land back on `#free`; signed in, download one chapter PDF and one ZIP and unzip it (Science should hold 13 files). Desktop 1440 px: no layout jump on load.
- **Owner/cofounder item:** publish the "Boards 2027 Excellence Kit" through a new release (manifest `kind` "kit"); the site, workflow and server already support it. Website-only, sign-up required.
- **Doctrine for CBQ links [owner]:** the free CBQ page lazytopper.com/cbq-class-10 is never promoted; every CBQ link points to /cbq-packs.
- **Engineering next:** the earlier lists stand (the Razorpay webhook URL move to Railway, the 13 Nov live tests, Meta CAPI, the WhatsApp thank-you once sending is live). Notes freebies are dropped for now (DECISION_LOG).
- **Follow-ups opened today:** `[FU-FREE-ACTIONLINT-NOT-RUN]`, `[FU-FREE-ANALYTICS-ALLOWLIST]`, `[FU-FREE-RATE-LIMIT-PER-PROCESS]`, `[FU-EXCELLENCE-KIT-RELEASE]`, `[FU-LIVE-TESTS-14NOV-FREE-RES]` (bodies in OPEN_QUESTIONS_AND_FOLLOWUPS).

## 2026-11-13 (daily, fifth; written 13 Nov night) - #1708 - #1724

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`6448258`** [git].

- **Done [gh]:** `#1708` - `#1724` merged (table in CURRENT_STATE). No grading change.
- **Owner action pending [coordinator]:** point the Razorpay webhook URL at the Railway URL directly (the Vercel `/api` rewrite is the leading cause of every `payment.captured` `bad_signature`). After the change, confirm one real payment is accepted and read the `#1715` log lines.
- **Owner live tests owed [coordinator]:** the Rs58 pack end to end (pay, who-first pop-up, ZIP, GST after payment); the admin merge with two test accounts; the parent-pay post-pay GST page; with `UNCLAIMED_ALERT_TO` set, one stuck order should email the owner once after 15 minutes.
- **Engineering next:** after the webhook URL moves, the earlier 12-13 Nov builds stand (Meta CAPI, UPI QR fallback, parent-pay first on Board Pass, sample-to-buy CTA, SEO pages, first-touch attribution). The WhatsApp thank-you with purchase details is ruled but waits for WhatsApp sending to be live.
- **Follow-ups opened today:** `[FU-WEBHOOK-BAD-SIGNATURE-VERCEL-REWRITE]`, `[FU-PARENTPAY-PROOF-IN-MEMORY]`, `[FU-UNCLAIMED-READ-CAP-200]`, `[FU-GST-SIGNEDIN-HELD-ORDERS]`, `[FU-UNCLAIMED-SWEEP-INTERVAL]`, `[FU-LIVE-TESTS-13NOV-PM]` (bodies in OPEN_QUESTIONS_AND_FOLLOWUPS).
- **Closed or settled today:** the "Board Pass admin moves stay MANUAL" ruling of the morning is reversed (the real-account merge moves a Board Pass; DECISION_LOG).

## 2026-11-13 (daily, fourth; written 13 Nov) - #1695 - #1706

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`8eb9b14`** [git].

- **Done [gh]:** `#1695` - `#1706` merged (table in CURRENT_STATE). No grading change.
- **First engineering item: the webhook 400s [coordinator].** Cause unknown since 8 Nov; `#1695` logs one reason per rejection. Read the next retry's log, then fix: acknowledge an already-handled business refusal with 200 so Razorpay stops retrying.
- **Owner live tests owed [coordinator]:** one-tap signed-out checkout; the WhatsApp tick; the pop-up re-test; signed-out "someone else"; server PDFs on a phone and a ZIP; the reload card on /cbq-packs, /pricing, /board-pass.
- **Awaiting the owner:** ad changes from the analysis doc, conversion counting fix first; a Meta CAPI token from the cofounder before the CAPI build.
- **Next builds (not started) [coordinator]:** Meta CAPI (email + phone hashed, ruled); UPI QR fallback / retry; parent-pay first on Board Pass; sample-to-buy CTA; SEO pages (CBQ chapter pages, /mock-test-class-10, /question-bank-class-10, /cbse-marking-scheme-class-10); first-touch attribution on orders; `[FU-SELFPAY-DUPLICATE-RISK]`; `#1681` follow-ups (revokeRefreshTokens etc.).
- **Closed or settled today:** `PACK_TEMPLATES_LIVE=1` set; `storage.rules` in the repo (`#1701`); Board Pass admin moves stay MANUAL (no build); `#1692`'s re-fetched cached link counts as a download (no change).

## 2026-11-12 (daily, third; written 12 Nov night) - #1687 - #1692

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`fe82a8b`** [git].

- **Done [gh]:** `#1687` - `#1692` merged (table in CURRENT_STATE). PAID-SHEET-1 is built (`#1687`); SERVER-PDF-1 (`#1690`, `#1691`, `#1692`) is complete in code and the templates are published. No grading change.
- **Owner live tests still owed [owner]:** (c) signed-out "someone else" plus the pop-up re-test with a Rs58 pack. (e) the Meta `PackPurchase` check is with the cofounder (`claude/META_PURCHASE_CHECK_FOR_COFOUNDER_2026-11-12.md`).
- **SERVER-PDF-1 live checks still owed [coordinator; `REVIEW_1692.md`]:** one ZIP (a Subject Pack chapter) with a real-length name; Android Chrome, iOS Safari and one in-app browser (Instagram); upload an answer for a server-downloaded paper code and confirm it is graded against that paper; exactly one `pack_download` per file; a preview with `VITE_PACK_SERVER_PDF_DISABLED=1` returns the in-browser build. One server-stamped file is already live-verified (Surface Areas CT1).
- **Owner decisions pending:** set the repo variable `PACK_TEMPLATES_LIVE=1` (until then a push run is dry; re-making templates after a bank change needs a manual "Run workflow" with "Dry run" unticked); whether to add a `storage.rules` file to the repo (rules today are private by default with only `ncert/` and `cbse/` public).
- **Kill switches now live [gh]:** `VITE_PAID_SHEET_DISABLED`, `PACK_SERVER_PDF_DISABLED` (server; both routes 404 so the client falls back), `VITE_PACK_SERVER_PDF_DISABLED` (client; also hides the ZIP buttons), plus those named in the previous blocks.
- **Owner items from the previous blocks that this block does not touch stand** (two approved ad edits, Track B funnel measurement, D mock-up, E and F decisions, dated checks 13-15 Nov / 15 Nov / 15-16 Nov / 18 Nov / 1 Dec).

## 2026-11-12 (daily, second; written 12 Nov) - #1676 - #1685

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`2545468`** [git].

- **Done [gh]:** `#1676` - `#1685` merged (table in CURRENT_STATE). No grading change. Owner live tests: `#1683` receipt email PASS; `#1685` move to the child's phone PASS [owner].
- **Build next: PAID-SHEET-1** (in progress). After a signed-in purchase and after a move, the confirmation and the "Who will use this?" card sit at the page bottom and the page scrolls away; show them as a pop-up. Same lane: My packs paper rows are squeezed on desktop.
- **Owner live tests still owed [owner; PR bodies]:** (c) signed-out "someone else" (payer and recipient one email each, invoice link present); (d) "Ways to sign in" (Firebase phone linking and the Google link popup, once on production); (e) Meta test-event: one paid test order = one Purchase with `eventID` = order id, none on reload or a second tab. Also `#1676` (all five paths), `#1680` (real signed-out Rs58 payment and reload), `#1681` (a live admin run), `#1682` (a real payment from /for-parents on the Vercel preview, and re-run its Lighthouse there).
- **Kill switches now live [gh]:** `CHECKOUT_SELF_ATTACH_DISABLED=1` (server) and `VITE_CHECKOUT_SELF_ATTACH_DISABLED` (client); `RECEIPT_EMAIL_DISABLED`; `VITE_SIGNIN_LINK_DISABLED`; the move-to-other kill switches named in the `#1685` body. Plus the hub switch `VITE_PRICING_HUB_DISABLED=1` from the previous block.
- **Owner items from the previous block that this block does not touch** (two approved ad edits, Track B funnel measurement, D mock-up, E and F decisions, dated checks 13-15 Nov / 15 Nov / 15-16 Nov / 18 Nov / 1 Dec) **stand.** The 1 Dec prerender re-capture now also reads the `/for-parents` captures (`#1682`).

## 2026-11-12 (daily; written 12 Nov) - #1669 - #1674

*(The owner items of every block below stand, except where this block narrows them. The 11 Nov item "Pricing page redesign" is DONE by `#1669` - `#1673`.)* Trunk at writing: **`9670339`** [coordinator]. `#1674` MERGED (`9670339`, 12 Nov 04:57 IST).

- **Done [gh]:** `#1669`, `#1670`, `#1671`, `#1672`, `#1673`, `#1674` merged (table in CURRENT_STATE). No grading change.
- **Today's focus, in the coordinator's 12 Nov order [coordinator, handoff "Today's focus"]:**
  1. **Owner checks.** Phone /pricing signed in: DONE (a small blank space below the offer cards is `[FU-HUB-CBQ-CARD-EMPTY-SPACE]`). STILL OWED: real signed-in payments on /board-pass and /cbq-packs, the parent-share row, and the My packs block after a real pack payment (`#1673`). Never pay beyond the owner's own test.
  2. **Track B: measure the funnel.** `#1674` is merged, so the two new pages record their page names.
  3. **Track A: two ad edits, owner-approved, NOT yet made:** Search > PDF Packs > "CBQs - case study & competency" RSA, final URL `/cbq-class-10` -> `/cbq-packs`; YouTube > "Parents - CBQ Electricity Short", final URL -> `/cbq-packs?subject=science`. **Leave the two "CBQ packs - competency and case study" RSAs on `/packs#cbq`** (the redirect keeps utm and gclid).
  4. **C and D mock-ups** (C: /for-parents first screen; D: the Board Pass moment). Mock-up first, owner OK before any build.
  5. **Follow-ups #1, #2, #3, #14** of the board: `[FU-HUB-CBQ-CARD-EMPTY-SPACE]`, `[FU-ACTIVITY-PAGE-NAMES-SALES]` (`#1674`), `[FU-BOARDPASS-MONTHPASS-CHECK]` (by design, see the board), this docs PR.
  6. **E (WhatsApp follow-up) and F (proof on cards): wait on the owner** (E is an owner decision; F needs owner inputs).
- **Plan lanes [coordinator]:** A ads; B measure funnel; C /for-parents first screen; D Board Pass moment; E WhatsApp follow-up; F proof on cards.
- **Owner decision pending:** the signed-out self-pay duplicate guard, `[FU-SELFPAY-DUPLICATE-RISK]`.
- **Dated checks [coordinator]:** **13-15 Nov** Quality Score, landing-page experience (confounded by the /packs rebuild, `[FU-PACKS-LPE-CONFOUNDED]`). **15 Nov** Vercel Speed Insights. **15-16 Nov** PDF Packs review (budget Rs8,000 a day). **18 Nov** YouTube purchases judgement (scheduled). **1 Dec** prerender re-capture task; deploy after 00:00 IST 1 Dec (`[FU-PRERENDER-DATE-TEXT-1DEC]`). The earlier dated checks in the blocks below that this block does not name stand.

## 2026-11-11 (daily; written 11 Nov) - #1660 - #1667

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`1cb0aae`** [git].

- **Done [git/gh]:** 8 PRs merged (table in CURRENT_STATE): `#1660` (the previous daily docs PR), `#1661`, `#1663`, `#1662`, `#1665`, `#1664`, `#1666`, `#1667`. No grading change. The "Daily docs PR is OWED" line in the coordinator's 11 Nov handoff is closed by this PR. Open PRs: none.
- **NEXT, in the owner's order** (the coordinator's handoff is `HANDOFF_COFOUNDER_SESSION_2026-11-11.md`, section 4):
  1. **Pricing page redesign (NEW, owner 11 Nov 10:07 IST: "include a task of pricing page redesign for the next session") [owner].** It is no longer ON HOLD. Order of work [coordinator, handoff section 5]: read the memory notes `areas/pricing-page-redesign.md` and `areas/pdf-packs.md` and search past chats for "pricing page redesign Pallabi" and "Option B pricing"; read Pallabi's proposal PDF (owner's `Downloads\Pricing page` folder) and today's live /pricing at 360 and 1280; write a one-page keep / adopt / drop table with reasons; make a static mock-up at 360 and 1280 and get the owner's OK BEFORE any build. The owner's rule (7 Nov): take the good points, do not adopt it wholesale; the page's many inbound links and its Razorpay integration must NOT break. Standing /pricing rulings to honour: one page for every account type; Board Pass first, then CBQ packs, then the Bundle and other packs, Basic last; only four prices up front (Board Pass, CBQ Rs199, Bundle Rs299, Chapter Rs49), Subject and Mock packs behind "only one subject?"; each pack card says what it does and does not include; no sideways swipe for packs; main table is Board Pass vs CBQ Pack vs Bundle with Basic folded in; trial and Basic "free" labels clearly different; prices show "+ GST"; the founding line and urgency strip (`#1664`) and "Buy for yourself" checkout (`#1662`) stay; packs are never called "optional"; no "AI" in selling copy and no "answer key". **Open questions from 8 Nov, to put to the owner in ONE message:** phone order, real numbers to show, tuition-price comparison range, founder photo. Build only after the mock-up is approved: one Opus builder (the Pay buttons are money), a strict reviewer, then proof that every inbound link keeps working (`?buy=`, `#packs`, `#my-packs`, `/pricing?buy=board_pass`, the /for-parents back link, ads final URLs and sitelinks), Razorpay and signed-in checkout unchanged, prerender re-capture, CLS <= 0.01 at 320-1440, GA4/Vercel/Meta events unchanged, and a live check signed out and signed in at 360 and 1280.
  2. **Owner's live phone check of `#1662` / `#1665`** [coordinator; the owner's real Rs58 purchase at 07:32 IST exposed the `#1665` bug and was fixed; the re-check of the whole signed-out self-pay path after sign-in is not recorded as done]. Never pay beyond the owner's own test.
  3. **Dated checks** [coordinator, handoff section 4; the project memory note `areas/dated-checks.md`]: **12 Nov** re-check the "Preview a Pack" sitelink (Under review) and Policy Manager. **13-15 Nov** Quality Score landing-page experience (now /packs is an island). **About 14 Nov** Resend Pro, then `GST_INVOICE_EMAIL_DAILY_CAP` 10 -> 30 on Railway (`[FU-RESEND-PRO]`). **15 Nov** Vercel Speed Insights per route (8 Nov baseline: LCP 2.24 s, RES 94, INP 296 ms, CLS 0.07). **16 Nov** PDF Packs review (scheduled, read-only): budget Rs8,000, keyword cleanup (remove "cbse class 10 study material" Rs2,072 and "class 10 board exam preparation material" Rs886, both spend with no conversions; add CBQ and case-study terms), cities vs All India on real orders. **18 Nov** YouTube purchase review (scheduled task `trig_01NvDCk4p8Uw1YbKn6R5EpaC`, 10:43 IST, read-only, writes `claude/YOUTUBE_PURCHASE_REVIEW_2026-11-18.md`). **1 Dec** change the "Board Pass Rs1,917 + GST" headline in the "Study online" ad group to Rs2,499 + GST; paint recapture (scheduled); the founding line and the strip phase change by themselves.
  4. **Growth plan step 2 (owner "yes to all", 06:13 IST) [owner]:** the remaining leak fixes - (a) pop-up load: at most one ask per visit, after measuring per-session counts in GA4 Explore; (b) ad-to-landing match (Meta to /for-parents; YouTube to /practice-hub is DONE); (c) "try one question free" as the first action without a sign-up wall; (d) sign-up to purchase cohort by first-user source over 14 days. Measure first, then propose, then build.
  5. **Follow-ups** (each has its own entry in OPEN_QUESTIONS_AND_FOLLOWUPS): `[FU-SELF-PAY-ADMIN-ATTACH]`, `[FU-META-FROM-PARAM]`, `[FU-FORPARENTS-INP]`, `[FU-URGENCY-TILE-CLEANUP]` (after 16 Feb), `[FU-PACKS-SIGNEDIN-CLS]`, `[FU-PACKS-FIRSTBUY-SKELETON-FILL]`. Also open: `[FU-ADS-SOLUTIONS-SITELINKS]` (owner to decide; flag the policy risk), and the question whether the PDF files themselves still say "answer key" (website copy is clean; decide only if Google ever flags the files).
- **ON HOLD (owner):** `[FU-YT-DEMO-VIDEO]`. `LIMITS_ENFORCE` must stay ON in Railway.
- **Owner-only clicks:** Railway Deploy; Google Ads budget Save (agent budget edits did not save twice) [coordinator]. Google Ads "Account prepaid funds are low": the owner must top up [coordinator].
- **Method notes [coordinator, handoff section 6].** Wait for EVERY CI check before a merge (see the process slips in CURRENT_STATE). Measure CLS only with a buffered `PerformanceObserver`. Ads changes are discussed with the owner first and made only on his words; the coordinator writes no product code and dispatches one builder per lane; a money-path PR gets ONE independent reviewer. The daily docs PR is one per day (CLAUDE.md section 10).

## 2026-11-09 (daily, evening; written 11 Nov) - #1657 - #1658

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`62f1483`** [git].

- **Done [git/gh]:** 2 PRs merged (table in CURRENT_STATE): `#1657` (the previous daily docs PR) and `#1658` PACKS-FIRSTBUY-1 (a CBQ-only owner sees the marked-sample link at once; a first purchase reserves 322 px, not a screenful). No grading change. The "Daily docs PR for #1658 is OWED" line in the coordinator's evening handoff is closed by this PR.
- **NEXT, in the owner's order** (the coordinator's handoff is `claude/HANDOFF_COFOUNDER_SESSION_2026-11-09_EVENING.md`, section 4):
  1. **Owner's analysis** [owner]: the owner will brief it at the start of the next session ("we will talk about analysis"). Ask what it should answer, propose the method, then run.
  2. **Owner phone check of `#1658` at 360 on lazytopper43** (`/packs#my-packs`: no big blank; the sample link opens the CBQ PDF) (`[FU-PACKS-FIRSTBUY-PHONE-CHECK]`).
  3. **"Study online" ad group:** check the 6 image approvals (Pending review); first search terms after 2-3 days; keep ad strength Excellent. Ads copy goes to the owner FIRST, and the claim must be true of the product: it is a website, not an app.
  4. **Ads sweep:** finish it from downloaded Ads and Assets CSV reports (the page-text read was PARTIAL, about 10 of 61 ads). Propose the 3 wording fixes (the "AI" description on a YouTube Students ad, "answer" in a Parents ad, "crack" in a Search v2 description) and a diagnosis of the NCERT Maths Solutions campaign (6 impressions, 0 clicks in 7 days). **Act ONLY with the owner's approval.** The shared sitelinks with "Solutions" are the owner's call (`[FU-ADS-SOLUTIONS-SITELINKS]`).
  5. **Dated checks:** 13-15 Nov Quality Score landing-page rating; **about 14 Nov Resend Pro, then raise `GST_INVOICE_EMAIL_DAILY_CAP` from 10 to 30 on Railway** (`[FU-RESEND-PRO]`); 15 Nov Vercel Speed Insights; 16 Nov PDF Packs review (scheduled, read-only); **1 Dec:** the paint recapture (scheduled) and change the "Board Pass Rs1,917 + GST" headline in the "Study online" ad to the new price, Rs2,499 + GST.
  6. **Parked, low:** `[FU-PACKS-FIRSTBUY-SKELETON-FILL]`, `[FU-PACKS-SIGNEDIN-CLS-MEASURE]`, `[FU-PACKS-PAPER-LINE-MERGE]`, `[FU-PACKS-CSS-BUDGET]`.
- **ON HOLD (owner):** `[FU-YT-DEMO-VIDEO]`; the pricing-page redesign. `LIMITS_ENFORCE` must stay ON in Railway.
- **Method notes [coordinator, evening handoff section 5].** Measure CLS only with a buffered `PerformanceObserver` and prove the instrument first. A repo Stop hook flags trunk squash commits as "Unverified" and asks to amend or force-push trunk: never do it (force-push to trunk is forbidden); detaching the shared clone's HEAD silences it.

## 2026-11-09 (daily, second) - #1652 - #1656

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`f7038237`** [git].

- **Done [git/gh]:** 5 PRs merged (table in CURRENT_STATE): `#1652`, `#1653`, `#1655`, `#1654`, `#1656`. No grading change. The previous daily docs PR is in; every pack file shows "Saved ✓"; the real marked CBQ sample is on CBQ pack pages 2-3 and the CBQ free samples and previews are regenerated; My packs opens the CBQ sample for a CBQ-only owner; the generic grading-failure wording is student-safe. `[FU-CBQ-SAMPLE]` is CLOSED by `#1654`; `[FU-PACKS-NONCBQ-SAVED]` is CLOSED by `#1653`.
- **NEXT, in the owner's order** (the coordinator's handoff is `claude/HANDOFF_COFOUNDER_SESSION_2026-11-09_PM.md`, section 4):
  1. Re-derive trunk. Read CURRENT_STATE (its second 9 Nov block), SURFACE_TRACKER and the "9 Nov (daily, second)" section of OPEN_QUESTIONS_AND_FOLLOWUPS. List open PRs with the gh REST API (none expected). If `version.json` is not the merge sha about 10 min after a merge, check the Vercel deployments first [coordinator].
  2. **`[FU-CBQ-SAMPLE-2-LIVE]`** (cheap, one Sonnet run in Chrome on a CBQ-only test account, see the project memory `areas/test-accounts.md`): My packs -> "See a marked sample" opens the CBQ PDF. Read-only; never pay.
  3. **Ads** (section 5 of the 8 Nov NIGHT handoff): the "study app" ad group in Sign-ups v2 (copy to the owner FIRST); the ad-text "AI" sweep (Google and YouTube); the search-terms review (NCERT Maths, YouTube).
  4. **Dated checks:** 13-15 Nov Quality Score landing-page rating; 15 Nov Vercel Speed Insights; 16 Nov PDF Packs review (scheduled, read-only); 1 Dec paint recapture (scheduled; the 1 Dec price switch also switches the static paint shells OFF until recaptured, `[FU-PAINT-SHELL-1DEC-RECAPTURE]`).
  5. **Reminders:** Google Ads balance; **Resend Pro about 14 Nov** (the free plan ends; then raise `GST_INVOICE_EMAIL_DAILY_CAP` from 10 to 30 on Railway; `[FU-RESEND-PRO]`).
  6. The remaining low-priority review follow-ups (8 Nov NIGHT handoff section 7 item 4): do NOT start unless the owner asks; none was hit by a real student [coordinator].
- **ON HOLD (owner):** `[FU-YT-DEMO-VIDEO]` (9 Nov 15:26 IST, "hold on to the youtube demo video"); the pricing-page redesign. `LIMITS_ENFORCE` must stay ON in Railway.
- **Google review:** both Demand Gen ads (the Dandiya ad after its reword, and the new Short ad on the revised Short `xriFjjp7acY`) need their review results checked.

## 2026-11-09 (daily) - #1641, #1643 - #1645, #1649 - #1651

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`13161d1`** [git].

- **Done [git/gh]:** 7 PRs merged (table in CURRENT_STATE): `#1641`, `#1644`, `#1643`, `#1645`, `#1649`, `#1650`, `#1651`. No grading change. The PDF-pack-to-Board-Pass bridge is live (pages 2-3 and a QR in bought packs, CBQ packs as 204 gradable coded sets in parts, the Answer Checker reads `PK-` codes, My packs first on `/packs`); the stale-tab "couldn't prepare these files" bug is fixed; `/packs` is collapsible. The previous block's "`#1641` open" line is superseded: it merged 8 Nov 19:04 UTC.
- **NEXT, in the owner's order:**
  1. Re-derive trunk. Read CURRENT_STATE (its 9 Nov block), SURFACE_TRACKER and the "9 Nov (daily)" section of OPEN_QUESTIONS_AND_FOLLOWUPS. List open PRs with the gh REST API (none expected). Read the coordinator's `claude/HANDOFF_COFOUNDER_SESSION_2026-11-09.md` (sections 2-3 hold the `#1651` rulings and the new FUs, recorded below).
  2. **CBQ marked sample, then regenerate the CBQ free samples and preview images** (`[FU-CBQ-SAMPLE]`, owner approved about Rs11): write one CBQ set answer sheet with planted mistakes (template `SAMPLE_SHEET_2026-11-08.md`), grade it on the owner account, verify the mistake types and the objective invariant (CLAUDE.md section 13), put it on the CBQ pack pages 2-3; then regenerate the CBQ free-sample PDFs and the shop preview images (still the old "Part k of n" layout).
  3. `[FU-PACKS-HOLDER-CARD-OWNER]` is CLOSED (9 Nov about 15:20 IST, [coordinator], live read in the owner's Chrome; no code change): the owner's own account had tapped "Not now" earlier that day, which sets `lt_pass_offers_snooze_until` for 24 h for all offers on that device, by design (PASS-OWNER-PACKS-1). Nothing to build.
  4. `[FU-PACKS-NONCBQ-SAVED]`: a non-CBQ Download shows "Preparing PDF..." then goes back to "Download" and never "Saved", because `setSavedIds` runs only when `file.codes.length > 0` (`PacksShop.tsx:1303` at `13161d1`) [coordinator]; a one-line change is proposed and waits for the owner.
  5. `[FU-PACKS-DOUBLE-PAY-DIALOG]` (an OWNER DECISION is needed first): closing Razorpay after a Bundle Buy leaves our own "Pay Rs353 / Can't pay yourself?" dialog open (pre-existing PayRescue behaviour; checkout code untouched) [coordinator].
  6. `[FU-PACKS-PAPER-LINE-MERGE]`: Download and Get-marked on ONE line per paper was not done because file ids are not paper codes and the mapping is unsafe without a signed-in test [coordinator].
  7. **Pricing-page redesign stays ON HOLD** (owner). `LIMITS_ENFORCE` must stay ON in Railway.
- **Live checks:** `#1651` PASSED a signed-in run in the owner's Chrome at 1280 and the owner's phone check at 360 (15:09 IST) [coordinator; owner]. Still owed: the pack-group live check on the owner account (download a pack: pages 2-3 and the QR; Answer Checker with a typed `PK-` code, which the owner is to test once; My packs panel at 360 and 1280), buy-resume and guest-pay signed in, full regression and the signed-in checklist. Chrome `resize_window` did not change the viewport, so 360 px checks need the owner's phone or Playwright (signed out). Unconfirmed morning-check item: a Chapter Test file shows its code on page 4 only (by design?) [coordinator].
- **Carried, unchanged:** the YouTube demo `[FU-YT-DEMO-VIDEO]`; `[FU-PRICING-MYPACKS-REDIRECT-CLS]`; `[FU-CBQ-H1-RESERVE]`; the ads items (study-app ad group, "AI" sweep of ad text, search-terms review); dated checks 13-15 Nov Quality Score, 15 Nov Vercel, 16 Nov PDF Packs (read-only), 1 Dec 07:56 IST paint recapture; reminders Google Ads balance and Resend Pro (about 14 Nov, then raise `GST_INVOICE_EMAIL_DAILY_CAP` 10 -> 30).

## 2026-11-08 (daily, second) - #1637 - #1647

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`1886217`** [git].

- **Done [git/gh]:** 7 PRs merged (table in CURRENT_STATE): `#1637`, `#1638`, `#1639`, `#1640`, `#1642`, `#1646`, `#1647`. No grading change. Server guard against a second Board Pass order; CBQ chooser and Answer Checker accessibility; first-visit Answer Checker phone paint; islands phase 2; "no AI in selling copy"; the pricing FAQ on how an answer is marked.
- **NEXT, in order** (the full queue is in the project handoff `claude/HANDOFF_COFOUNDER_SESSION_2026-11-08_NIGHT.md`):
  1. Re-derive trunk. Read CURRENT_STATE (its second-daily block), SURFACE_TRACKER and the "8 Nov (daily, second)" section of OPEN_QUESTIONS_AND_FOLLOWUPS. List open PRs with the gh REST API (GraphQL is blocked).
  2. **MERGE THE PACK GROUP FIRST, in this order: `#1644` -> `#1643` -> `#1645`**, back to back, each at its reviewed head with `sha=<head>`. `#1643` and `#1645` owe the rework of the owner's 22:45 ruling (CBQ in parts; My packs panel on the first screen, CLS <= 0.01): delta review before merge. Then `#1641` (quick fixes + delta). `#1647` is already merged.
  3. **After the pack group is live (owner approved the grade):** live check on the owner's account (download a pack: pages 2-3 and the QR; Answer Checker with a `PK-` code; My packs panel at 360 and 1280, no jump; a Board Pass holder sees the packs card, not the Board Pass card). `#1647` is merged: re-download the `PK-M-RN-CT1` graded sheet from the owner account (correct header now) and re-host it. `[FU-CBQ-SAMPLE]`: grade one CBQ set (about Rs11 of the owner's allowance) and use it on the CBQ pack pages. Regenerate the CBQ free-sample PDFs and shop preview images. Full regression, signed-in checklist, perf matrix "after" columns.
  4. **Owner-approved small items:** `[FU-YT-DEMO-VIDEO]` (script and storyboard to the owner first), `[FU-PRICING-MYPACKS-REDIRECT-CLS]`, `[FU-CBQ-H1-RESERVE]`.
  5. **Dated checks:** 13-15 Nov Quality Score landing-page rating; 15 Nov Vercel Speed Insights; 16 Nov PDF Packs review; 1 Dec 07:56 IST paint-shell and /for-parents recapture. Reminders: Google Ads balance (about 2 days at the 8 Nov rate), Resend Pro (free plan ends about 14 Nov, then `GST_INVOICE_EMAIL_DAILY_CAP` 10 -> 30).
  6. Ads still to do: the "study app" ad group in Sign-ups v2 (copy to the owner first), an "AI" sweep of ad text, search-terms review for NCERT Maths and YouTube.
  7. **Pricing-page redesign stays ON HOLD** (owner, 7 Nov 23:44). `LIMITS_ENFORCE` must stay ON in Railway.

## 2026-11-08 (daily) - #1628 - #1635

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`ca6f1f1c`** [git].

- **Done [git/gh]:** 8 PRs merged (table in CURRENT_STATE): `#1628` to `#1635`. No grading change. Speed work shipped for /login, layout shift, the practice hub, the CBQ chooser, the mobile bottom nav and the Answer Checker first paint. GST follow-ups shipped in `#1628`.
- **NEXT, in order** (the queue is in the project handoff `claude/HANDOFF_COFOUNDER_SESSION_2026-11-08.md`):
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "8 Nov (daily)" section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. **1 Dec first, by date:** `[FU-PAINT-SHELL-1DEC-RECAPTURE]`. Re-run the capture (a `[ci-full]` capture PR) on the morning of 1 Dec; until then /login and /check-improve use the blank shell.
  3. **Islands phase 2:** NCERT Hub, Important Questions, CBQ chapter pages (`[FU-ISLANDS-PHASE-2]`).
  4. **GST and server follow-ups:** `[FU-BOARDPASS-SERVER-DUP-GUARD]`, `[FU-GST-TEST-ORDERS-14OCT]` (owner to confirm), `[FU-RESEND-PRO]` (free plan runs out about 14 Nov).
  5. **Pricing-page redesign is ON HOLD** (owner, 7 Nov 23:44, "2. Hold"). Do not start it.
  6. Carried: the 6 Nov grader second-surface live checks; GSC indexing for the Exemplar Science pages and /packs; the money check; ads "+ GST".

## 2026-11-07 (daily, second) - #1625 - #1626

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`6f578d2b`** [git].

- **Done [git/gh]:** 2 PRs merged (table in CURRENT_STATE): `#1625`, `#1626`. No grading change. GST invoicing is LIVE (flags ON, verified with two Rs 58 test purchases). Closed: `[FU-GST-PAST-SALES-INVOICES]` (`#1625`), `[FU-REGRESSION-BASELINE-LIVE-ISSUES]` items (a) to (e) (`#1626`), `[FU-GST-INVOICE-SECRET-ROTATE]` (rotated 22:52 IST by the owner).
- **NEXT, in order:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "7 Nov (daily, second)" section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. **Full signed-out regression and the signed-in checklist on trunk `6f578d2b`** (the 8 Nov session is running it).
  3. **GST follow-ups:** `[FU-RESEND-PRO]` (owner buys Pro before about 14 Nov, then `GST_INVOICE_EMAIL_DAILY_CAP` to 30); re-click "Send state forms" on 8 Nov for the 3 buyers Razorpay could not check; `[FU-GST-BUY-LINK-STATE-HIDDEN]`; `[FU-MONTHPASS-BOARDPASS-UPGRADE]` (owner question); `[FU-PENDINGBELL-AUTH-LOADING]`; `[FU-DESKTOPSHELL-BELL-COMMENT]` (forbidden file, needs the owner's OK); `[FU-PACKS-MYPACKS-SIGNEDOUT]`; `[FU-CBQ-H1-RESERVE]`; `[FU-BROWSE-SLOT-COLLAPSE]`.
  4. **Speed, by traffic:** /login mobile LCP 6.5 s first, then CLS on practice-hub / home / browse, then for-parents INP, then islands phase 2.
  5. Carried from the 7 Nov block: GSC indexing for the Exemplar Science pages and /packs; the grader second-surface live checks of the 6 Nov block (`#1583`, `#1584`, `#1585`); the money check; ads "+ GST".

## 2026-11-07 (daily) - #1619 - #1623

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`46905d05`** [git].

- **Done [git/gh]:** 5 PRs merged (table in CURRENT_STATE): `#1620`, `#1619`, `#1622`, `#1623`, `#1621`. No grading change. The GST invoice work is DARK (`GST_INVOICE_ENABLED` and `VITE_GST_STATE_FIELD` OFF).
- **Closed:** `[FU-VITE-MANUALCHUNKS-ISLANDS]` (manual chunks in `#1620`, `#1622`; islands phase 1 in `#1621`; phase 2 is the new `[FU-ISLANDS-PHASE-2]`). `[FU-GST-INVOICE-1]` is built in `#1619` / `#1623` but NOT switched on.
- **NEXT, in order:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "7 Nov (daily)" section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. **Before switching GST invoices on:** rotate `INVOICE_LINK_SECRET` on Railway (it was shown on screen once); then set `GST_INVOICE_ENABLED` and `VITE_GST_STATE_FIELD`, make one real test payment (state + PIN both required, no address field) and check the invoice number (`LT/26-27`, gapless), the CGST/SGST vs IGST split, the PDF on /packs and the admin GSTR-1 CSVs.
  3. **Past-sales invoices (16 Sep to 6 Nov):** build the emailed one-tap state + PIN form (owner ruling; the CA confirmed in writing that invoices are required).
  4. **Speed, in the owner's traffic order:** login LCP (mobile 6.48 s), then CLS on practice-hub / home / browse, then for-parents INP (536 ms), then islands phase 2 (ncert-class-10, highly-probable, cbq-class-10). Judge by PageSpeed and Vercel real-user data.
  5. **Search:** GSC indexing for the 11 Exemplar Science pages and /packs (reminder set for 8 Nov 12:45). Bing was fed through IndexNow (80 URLs).
  6. Carried: the grader second-surface live checks of the 6 Nov block (`#1583`, `#1584`, `#1585`); the money check; ads "+ GST".

## 2026-11-06 (daily, covers 5 Nov, 6 Nov and early 7 Nov IST) - #1573 - #1617

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`28394aed`** [git].

- **Done [git/gh]:** 44 PRs merged (table in CURRENT_STATE). GST-exclusive pricing is live from 00:00 IST 7 Nov (`#1560`, prerender re-captured in `#1613`). Grading behaviour changed in `#1575`, `#1582`, `#1583`, `#1584`, `#1585` (per-surface table in CURRENT_STATE); their second-surface live checks are owed, so those lanes are PARTIAL until done.
- **Closed:** `[FU-PACK-DELETED-SYLLABUS-ITEMS]` (`#1580`), `[FU-SPEED-PRACTICE-UNIFY-LONGTASK]` (`#1592`), `[FU-EARLY-UPGRADE-FRESH-TRIAL]` (`#1573`, Me/Progress lock flash for a hydrating trial), `[FU-SIMPLER-SIGNED-IN-CHECKOUT]` (`#1574`), the GST rollout steps of the 4 Nov block (merged, cut-off moved to 7 Nov, prerender re-captured).
- **NEXT, in order:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "6 Nov (daily)" section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. **Money check (production, no payment):** open a checkout for the Board Pass, the month pass and one pack; the Razorpay amount must equal the total on the button (Rs 2,262 / Rs 707 / Rs 58-353). Tags must read "Rs X + GST" on /pricing, /packs, internal pages and the Important Questions row.
  3. **Grader live checks (section 4a, two surfaces each):** `#1583`, `#1584`, `#1585` as listed in CURRENT_STATE "Live checks owed".
  4. **Site speed, judged as the owner ruled:** Google PageSpeed (mobile) and Vercel Speed Insights real-user data per route (now per family after `#1603`) on a mid-range Android / 4G target. Open items: `[FU-VITE-MANUALCHUNKS-ISLANDS]` (needs the owner's OK for `vite.config.ts`), `[FU-PRACTICE-HUB-CBQ-CLS]`, `[FU-BOTTOM-NAV-LATE-GROWTH]` and `[FU-DESKTOP-MI-SIDEBAR-SHIFT]` (forbidden files: ask first). Optional `[FU-POST-DEPLOY-CACHE-WARM]`.
  5. **Ads (ask the owner first):** price assets and ad copy to "+ GST" (owner reversed the base-price-only ruling); age exclusions as ruled (55+ on all Search ad groups, 18-24 on PDF Packs; confirm they are applied in the account); watch `[FU-ADS-IMAGE-REVIEW]`. Carried: `[FU-ADS-DEFERRED-4NOV]` items not yet done.
  6. **Invoices:** `[FU-GST-INVOICE-1]` (state + PIN, CA gaps messaged; GSTR-1 deferred).
  7. **Content:** `[FU-SCI-SOLUTIONS-BANK-REPAIR]` (bank lane; `src/data/**` needs owner approval), `[FU-SCI-UNITS-NONE-CASES]`, `[FU-SCI-PAGES-INDEXING]` (request indexing for the 2 Science pages).
  8. **Smaller:** `[FU-SPEED-HUB-2-RECHECKS]`, `[FU-PACKS-ENABLED-PREVIEW-ENV]`.
- **Housekeeping:** repo back to PRIVATE (owner) at session end; delete merged lane branches and the `/home/claude/wt/*` worktrees; `[FU-GRADER-2027-PRICE]` by 15 Dec; issue `#1586` (nightly clock run).

## 2026-11-04 (daily, third) - #1550 - #1571

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`1fee3557`** [git].

- **Done [git/gh]:** 21 PRs merged (table in CURRENT_STATE), all CI-green; `#1560` GST-EXCL-1 is open and unmerged on purpose. Grading behaviour changed in `#1558`, `#1559`, `#1570`, `#1567` (see CURRENT_STATE for the per-surface table); the second-surface live checks are still owed, so those lanes are PARTIAL until done.
- **Closed today:** `[FU-CODE-SENT-NAMES-TARGET]` (`#1550`), `[FU-DESKTOP-ACCOUNT-MENU-SHARE]` and `[FU-NAV1-DUPLICATE-BACK-LINKS]` (`#1552`), `[FU-PACK-PREVIEW-PER-SUBJECT]` (`#1569`), the Chapter Test / Full Mock code collision and the grade-time overwrite (`#1562`, with `#1556` for worksheets), the paper-routing offer (`#1561`, `#1563`, `#1571`).
- **NEXT, in order [coordinator]:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "4 Nov (third)" section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. **GST-EXCL-1 (`#1560`) - owner deferred the "+ GST" rollout (4 Nov 21:29 IST: "we won't roll out new prices tonight").** Ask the owner for the rollout moment first. Its cutoff constant is already in the past, so it switches ON the moment it deploys: for a future moment change `GST_EXCLUSIVE_FROM_MS` (server `passPricing.cjs` and client `config/pricing.ts`, parity test) and re-run the clock tests. Update the branch (behind trunk; expect small additive conflicts in `nudgeEmail.cjs`, `PackSampleLink.tsx`, `PacksPage.test.tsx`, `date-sensitive-tests.json`). Right after it deploys: re-capture the prerendered snapshots (PR from trunk with an empty commit and `[ci-full]` in the title -> the `capture` job uploads `prerendered-<PR>` -> `rm -rf lazytopper/prerendered`, unzip into `lazytopper/`, commit `lazytopper/prerendered/**` and `public/sitemap.xml` if changed), then open a checkout WITHOUT paying and confirm the Razorpay amount equals the total (Board Pass Rs 2,262; packs Rs 58 / 117 / 235 / 353; top-ups Rs 58 / 176). Review follow-ups: `[FU-GST-REVIEW-ITEMS]`.
  3. **Then, with the owner:** Google Ads price assets -> "+ GST" (disabled scheduled task `trig_01N4REzF5uAn5Cui5BBm1bdd` holds the exact instructions), Meta copy via Pallabi (the owner sends it), YouTube descriptions (Shorts with on-screen prices cannot be edited).
  4. **PDF Packs bid switch** (owner deferred 21:35): "Search | PDF Packs" Maximize clicks -> Maximize conversion value, NO target, Rs 6,000 a day unchanged; verify the goal is purchase only first; screenshots. Disabled scheduled task `trig_01VuGKwUH3fUsV2tfZsjVX7A` holds the instructions. Evening is when purchases happen (owner wanted about 11 pm). Ads rule: ask the owner first.
  5. **YouTube / Demand Gen ad URL suffix** (code side merged in `#1568`): set Final URL suffix `utm_source=youtube&utm_medium=paid&utm_campaign={campaignid}` (no leading "?", not also in the tracking template). Ask the owner first.
  6. **Live verifications owed (section 4a)**: the list in CURRENT_STATE "Live checks", especially the second surface for `#1559` / `#1570` / `#1567`.
  7. **New product items the owner asked to add (4 Nov 22:59)**: `[FU-EARLY-UPGRADE-FRESH-TRIAL]` and `[FU-SIMPLER-SIGNED-IN-CHECKOUT]` (payment path: strict review; sequence after `#1560`).
  8. **Content (doctrine section 5)**: `[FU-PACK-DELETED-SYLLABUS-ITEMS]` - verify against `scripts/src/syllabusGuard.ts` and remove / replace in the paid packs, then regenerate.
- **Housekeeping:** the invoice work (`[FU-GST-INVOICE-1]`) waits on the CA team; repo back to PRIVATE (owner) at session end; delete merged lane branches; `[FU-GRADER-2027-PRICE]` by 15 Dec.

## 2026-11-04 (daily, second) - #1533 - #1548

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`e0c2517b`** [git].

- **Done [git/gh]:** 14 PRs merged (table in CURRENT_STATE), all CI-green. No grading behaviour changed. Pay-first account creation and the 6-digit email code are built AND switched on [coordinator]; NAV-1 adds Back + Home to every page; the Premium lock now sells the Board Pass; the server enforces the pack re-download date.
- **Closed today:** `[FU-CHECKOUT-WHO-2]` (`#1533`), `[FU-CHECKOUT-WHO-LIVE-TEST]` (superseded by owner tests T1-T6: T1, T2 passed, T3-T6 pending; `#1537`/`#1538` fixed what the first test found), `[FU-REDOWNLOAD-DATE-SERVER]` (`#1544`, mount still owed: `[FU-ENDED-PACKS-NOTE-MOUNT]`), `[FU-TEST-FLAKES-UNDER-LOAD]` (`#1547`), `[FU-BOARD-PASS-PACK-OFFERS]` (`#1540`).
- **NEXT, in order [coordinator]:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the "4 Nov (second)" section of OPEN_QUESTIONS_AND_FOLLOWUPS. Read DECISION_LOG before diagnosing sales.
  2. **Owner tests T3-T6** (pay-first and email code are live; T1, T2 and EMAIL-CODE-1 passed). Watch Railway logs and admin Purchases for `account_not_created` notes. Rollback for pay-first = Railway `PAY_AUTO_ACCOUNT_ENABLED` off (+ Vercel var off + redeploy).
  3. **"Code sent" message** names the masked email/phone and offers "Change it" (owner 14:42) - `[FU-CODE-SENT-NAMES-TARGET]`.
  4. **Abandoned-checkout emails missing in Resend** - diagnose (`[FU-ABANDONED-CHECKOUT-NOT-IN-RESEND]`); keep the Resend Pro decision in view (`[FU-RESEND-PRO]`).
  5. Small owner-gated follow-ups: DesktopShell "Premium active" (needs owner permission for the forbidden file), duplicate page-level back links after NAV-1, mount `EndedPacksNote` + "May re-exam" pack decision before March, Razorpay contact field optional (owner/Ayush), founding email "Premium" wording + `foundingPriceLine` clock.
  6. Not built: the one-payment add-on (`ADDON-1`, dark when built). Thu 5 Nov: Google Ads expert call.
  7. By 1 Dec: Board Pass rename decision (`[FU-BOARD-PASS-RENAME]`), with the Rs 2,499 change.
- **Housekeeping:** mark the owner-identified test account (named in the coordinator handoff) as a test account in admin/analytics (`[FU-TEST-ACCOUNT-MARKING-4NOV]`); WhatsApp Business number; repo back to PRIVATE (owner); delete merged lane branches.

## 2026-11-04 (daily) - #1514 - #1531

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`dcbf3a54`** [git].

- **Done [git/gh]:** 18 PRs merged (table in CURRENT_STATE), all CI-green. No grading behaviour changed. /pricing rebuilt (Option B v3); pack credit removed for packs paid from 2026-11-05 00:00 IST; checkout-who built DARK.
- **NEXT, in order [coordinator]:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the 4 Nov section of OPEN_QUESTIONS_AND_FOLLOWUPS. Read DECISION_LOG before diagnosing sales.
  2. **Wed 4 Nov 11:30 IST: Google Ads expert call.** Also top up the Google Ads balance ("Balance is running low"). Discuss with the owner before ANY ads change; only wording and link fixes were pre-approved, and none were needed.
  3. **Fix CHECKOUT-WHO-2 before the flag flip** (blocking): email-link prompt, webhook delivery, enumeration hardening. Then the owner's Rs 49 live test of the new checkout in all three flows (signed out, signed in for self, signed in for someone else). Only after both, set `CHECKOUT_WHO_ENABLED=1` (Railway) and `VITE_CHECKOUT_WHO_ENABLED=1` (Vercel) and redeploy both.
  4. **Live-verify** the "Your pack is ready" toast on a pay-by-phone purchase, the sample-to-buy button and the download-wall pack offer at 360 and 1280 px.
  5. **Watch the two flags set 3 Nov:** after 08:00 IST check that the founding email and the abandoned-checkout email send inside the window and under the cap.
  6. Owner confirms the Basic line now reads "practice sets" instead of "limited practice" (`#1525`).
  7. Build lanes still waiting for a go: pack offers to Board Pass owners; post-payment cross-sell ("Your Board Pass is on. Now practise the paper half..."); one-payment add-on at checkout.
  8. Before 31 March 2027: server-side enforcement of the re-download date. By 1 Dec: decide whether to rename "Board Pass" to a plan-style name (if yes, ship it with the Rs 2,499 change).
- **Housekeeping:** repo back to PRIVATE (owner); delete merged lane branches.

## 2026-11-03 (daily) - #1494 - #1512

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`51aef1a8`** [git].

- **Done [git/gh]:** 17 product PRs (table in CURRENT_STATE), all CI-green. No grading behaviour changed. Google sign-in by redirect is live for everyone (rollback: `VITE_GOOGLE_SIGNIN_MODE=popup`). Pay by phone is LIVE (corrects the 2 Nov "dark" lines). **In flight at writing:** PACKS-CONVERT-1 (/packs conversion, owner-approved).
- **NEXT, in order [coordinator]:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the 3 Nov section of OPEN_QUESTIONS_AND_FOLLOWUPS. Do not diagnose sales before reading DECISION_LOG (3 Nov lesson: the first diagnosis was wrong on three counts).
  2. **Wed 4 Nov 11:30 IST: Google Ads expert call** (Shubham Rawat). Bring: the `/cbq-class-10` disapproval and the `#1503` reword, the "Enabling dishonest behavior" appeals, and the question whether "solutions" on /packs ("Every question. Worked solutions.") is safe on an ad landing page.
  3. **Then the Wed 4 Nov ads review** (carried from 2 Nov): sign-in data now that redirect is live; demote the sign_up conversion to Secondary once first_graded records; PDF Packs spend against purchases; Navratri ad replace or pause; Science Important Qs purchases; is YouTube at Rs 4,000/day paying back; city comparison (both Search campaigns all-India and utm-tagged); YouTube CBQ ads land on `/practice-hub?cbq=1`, not on a page that sells the CBQ pack (ad change, decide here). Discuss with the owner before ANY ads change.
  4. **PACKS-CONVERT-1** (in flight): review and merge when green; live-verify at 360 and 1280 px.
  5. **Live-verify what is not yet verified** (list in the 3 Nov follow-ups): Byte showing the CBQ pack to a fresh sign-up from a CBQ landing (needs the unused owner test account); `#1511` abandoned-checkout email (flag off; test with a Rs 49 checkout abandoned on a test account, owner sets `ABANDONED_CHECKOUT_EMAIL_ENABLED=1`, one email in window, a second run sends none); a real Rs 49 pay-by-phone purchase reaching GA4 and Ads; `#1457`; the 2 Nov list. Two or more surfaces for anything that touches a grading path (CLAUDE.md section 4a).
  6. Board Pass checkouts abandoned at the payment screen (15 of 25 orders had zero payment attempts) are the main money leak: next lane candidates are in the follow-ups; the app decision is deferred to the next session.
  7. Carried over: Resend Pro; check Railway for `TRIAL_EMAIL_ENABLED`, `NUDGE_EMAIL_ENABLED`, `NUDGE_FOUNDING_EMAIL_ENABLED`, `PACK_NUDGE_ENABLED` (default off, state not verified); month pass for new accounts and the 1 Dec switch to Rs 2,499; city list v2; delete the old private Shorts.
- **Owner items [coordinator]:**
  - **Top up Google Ads by Thu 5 Nov** (funds were Rs 46.5k at about Rs 12.5k/day on 2 Nov).
  - **Switch the repo to PRIVATE.**
  - **Delete branches** `lane/mistake-calc-1`, `assets/cbq-ads-1nov`, `assets/ads-images-2nov`, and today's merged `lane/*` branches (the proxy blocks deletion from the container).
  - WhatsApp Business number, then update Docs artifact NbJoDvrKhykEGqqoWgKknV.
- **Standing for builders [coordinator]:** unchanged. lane-overlap is a required check. Fix the date-sensitive CI guard with `node lazytopper/scripts/testClock/dateSensitive.mjs --write`. On ad landing pages do not use answer(s), answer key, solutions, hack, trick, crack, leak (`#1503`). No refund wording anywhere (`#1499`). No test-account emails in the repo.

## 2026-11-02 (daily) - #1479 - #1492

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`179b6c52`** [git].

- **Done [git/gh]:** 15 product PRs (table in CURRENT_STATE), all CI-green. No grading behaviour changed. Nothing is in flight: no open PRs at writing.
- **NEXT, in order [coordinator; handoff 2 Nov section 5]:**
  1. Re-derive trunk. Read CURRENT_STATE, SURFACE_TRACKER and the 2 Nov section of OPEN_QUESTIONS_AND_FOLLOWUPS.
  2. Live-verify the 2 Nov lanes (list in the follow-ups): offers block on all six surfaces (two paths at least, section 4a), one-tap pay, sample PDFs, covers, `#1480` CBQ tutor gate, `#1484` first action, `#1481` sign-in telemetry. Phone pay only after the flags are on (owner decides who sets `GUEST_PAY_ENABLED`, `PAYMENT_EMAIL_ENABLED`, `VITE_GUEST_PAY_ENABLED`).
  3. Ads: confirm the 2 new YouTube ads are approved, then pause the old Limited Electricity ad; read the appeal result (if it failed: fresh ads with clean words and/or book the Google Ads expert call); check the PDF Packs CPC against the Rs 30 cap. **Remind the owner to top up by Thu 5 Nov.** Discuss with the owner before ANY ads change.
  4. **Wed 4 Nov ads review:** sign-in data; demote the sign_up conversion to Secondary once first_graded records; PDF Packs spend against purchases; Navratri ad replace or pause; Science Important Qs purchases 2-3 days after `#1489` deployed; is the YouTube Rs 4,000/day paying back; compare cities now that both Search campaigns are all-India and utm-tagged.
  5. Carried over: Resend Pro; inactive-buyer nudge text (waits for owner approval); month pass refused for new accounts and the 1 Dec switch to Rs 2,499; live-verify `#1457`; city list v2; delete the old private Shorts.
  6. Owner: switch the repo to PRIVATE; delete branches `assets/cbq-ads-1nov` and `assets/ads-images-2nov` (the proxy blocks deletion from the container); WhatsApp Business number, then update Docs artifact NbJoDvrKhykEGqqoWgKknV.
- **Standing for builders [coordinator]:** unchanged. lane-overlap is a required check: draft the overlapping siblings, merge, then mark the next ready. Fix the date-sensitive CI guard with `node lazytopper/scripts/testClock/dateSensitive.mjs --write`.


## 2026-11-01 (daily) - #1463 - #1475

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`a818698a`** [git].

- **Done [git/gh]:** 13 product PRs (table in CURRENT_STATE), all CI-green. Ads: 40 cities, income filter, policy-safe copy, new broad keywords and negatives, parents YouTube group live [coordinator].
- **NEXT, in order [coordinator; handoff 1 Nov section 5]:**
  1. Owner: switch the repo to PRIVATE; delete branch `assets/cbq-ads-1nov`; appeal or replace the disapproved Google Ads business logo.
  2. Live-verify the tutor lanes: `[FU-CBQ-TUTOR-TASTE-LIVE]`, `[FU-TUTOR-MEM-LIVE]`, `[FU-TUTOR-STICKY-LIVE]`, `[FU-TUTOR-KEYS-PUBLIC-PAGES]`.
  3. **Mon 2 Nov ads review** (31 Oct item 8 plus): effect of 40 cities and the income filter on cost per sign-up and purchases; search terms of the 14 new broad keywords; parents ad group first numbers; logo appeal; `[FU-ADS-CITY-LIST-V2]`. Discuss with the owner before ANY ads change.
  4. 31 Oct items 2, 5, 6, 7 stand (pricing after-checks, Resend, paid-but-inactive buyers, `#1457` live-verify).
  5. Live-verify the morning lanes: `#1463` (ladder share in GA4), `#1465` (rescue card after a closed checkout), `#1466` (Ads purchase conversion fires with value), `#1468` (PDF footer), `#1469` (WhatsApp on /packs).
- **Standing for builders [coordinator]:** unchanged from 31 Oct. lane-overlap is a required check: draft the other overlapping PRs (`ccr/convert_to_draft`), merge, then `ccr/ready_for_review` the next.


## 2026-10-31 (daily) - #1445 - #1458

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`ba213620`** [git].

- **Done [git/gh]:** 14 product PRs (table in CURRENT_STATE), all CI-green. Pricing is now fixed (PRICE-FIXED-1).
- **NEXT, in order [coordinator; handoff 6]:**
  1. Owner: switch the repo to PRIVATE; delete branch `assets/ads-3d-31oct` (the proxy blocks branch deletion); top up Google Ads.
  2. **PRICE-FIXED-1 after-checks:** on 1 Nov /pricing shows the founding offer only; a new account cannot buy month (409 `month_pass_retired`); an existing Board Pass holder's page is unchanged; at 1 Dec 00:00 IST the price becomes Rs 2,499 and the offer line disappears (date-dependent tests in the clock manifest).
  3. Check the 31 Oct ads changes: CBQ pack ad impressions, schedule effect, ad strength after review.
  4. **Ads price audit (read-only, then DISCUSS with the owner before ANY ads change):** every ad, sitelink, end card (Dussehra) or video description with Rs 599 / Rs 999 / "per month" / "save 20%" / the falling price, and the PDF Packs "Board Pass to /pricing" sitelink.
  5. Resend: have the owner sign in with Google in Chrome, confirm the sending account, check bounces and daily volume, buy Pro.
  6. Paid-but-inactive buyers: first-win nudge for `sh...`; a personal hello from support@ for `th...` (owner approves the text).
  7. Live-verify `#1457` (parent page of a paid student).
  8. **Mon 2 Nov ads review:** weekend numbers and 3D ads against the old ones; PDF Packs probation (Rs 5k/day spend against 1 Board Pass plus 1 bundle on 31 Oct); remove the paused "online test class 10 cbse" keyword; IITian in YouTube video descriptions; YouTube landing A/B (/check-improve against /practice-hub); GA4 purchase value fix; pending image reviews. Do not apply Google auto-recommendations before this review.
  9. Ads not done on 31 Oct: PDF Packs sitelinks (account cap 20; no Rs 599 in any price); merge the duplicate CBQ ad groups keeping "competency based questions class 10" (about 14.8k/mo) on a pack ad; hour-by-hour GA4 visitors; YouTube CBQ campaign stays paused (ask the owner first).
  10. Follow-ups in OPEN_QUESTIONS (this date); the 30 Oct lists stand.
- **Standing for builders [coordinator]:** never touch `C:\Projects\Lazytopper-Production`; all work in the cloud container, delete container worktrees when done; desktop plus mobile at all sizes; honest copy; Rs 599 / Rs 999 invisible to anyone without a month purchase; Exam Trends in ads quotes only Trigonometry about 12 and unit totals (Algebra 20, Geometry 15, Trig 12 = 47/80); "Made by an IITian" or "Made by an IITian (IIT Kanpur)" only, never on clean Search images.
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-30 (daily, part 3) - #1439, #1441 - #1443

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`0606546a`** [git].

- **Done [coordinator]:** 4 PRs (table in CURRENT_STATE). `RENAME-OPS-1` is no longer in flight.
- **NEXT [coordinator]:**
  1. Owner opens `/admin/students` and confirms the "Disputed answer keys" card shows the test challenge on `CHEM-EXMPLR-1-MCQ-002`, then resolves it (`[FU-KEYDISPUTE-ADMIN-CARD-LIVE]`).
  2. Watch the key-dispute queue; each real report is a data fix.
  3. Earlier lists stand (Mon 2 Nov Google Ads review, `[FU-ONE-MIN-SIGNED-OUT-GRADE]`, `[FU-HOME-LADDER-PHONE]`).
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-30 (daily, part 2) - #1434 - #1438: ONE-MINUTE-1, HOME-LADDER-1, HOME-LADDER-1b, RENAME-SWEEP-1, RENAME-SERVER-1

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`8f201e3e`** [git].

- **Done [coordinator]:** 5 product PRs (table in CURRENT_STATE). In flight: `RENAME-OPS-1`.
- **NEXT [coordinator]:**
  1. Owner checks a signed-out ad arrival grade in incognito (`[FU-ONE-MIN-SIGNED-OUT-GRADE]`).
  2. Phone-width live check of the Home ladder (`[FU-HOME-LADDER-PHONE]`).
  3. Mon 2 Nov Google Ads review: YouTube Students on Sign-ups at 1,500/day, Search v2 at 2,500/day, PDF Packs 122 keywords and 3 appealed ads (see DECISION_LOG).
  4. `[FU-PREV-OFFERED-CHECK-RE-BOUNDARY]` (minor).
  5. Earlier lists stand (`[FU-ACTIVATION-ONE-MINUTE]` is now built as the ladder; read its activation numbers after a few days).
- **Naming for builders:** say "Answer Checker" in all new copy, ads and docs; "Check & Improve" is the old name (see CLAUDE.md section 1).
- **Doc-only note:** this PR touches only `CLAUDE.md` and `handoff/`.

## 2026-10-30 (daily) - AFTER #1422 - #1432 (docs builder, CLAUDE.md section 10)

*(The owner items of every block below stand, except where this block narrows them.)* Trunk at writing: **`0b37b4b1`** (`0b37b4b1364fb248fd7cd42aaa5f4efa2b16ef50`, = `#1431`) [git/gh].

- **Done [git/gh]:** 11 product PRs (table in CURRENT_STATE). Open: `#1399` MISTAKE-CALC-1 (draft, HELD).
- **NEXT, in order [coordinator]:**
  1. **Mon 2 Nov Google Ads review:** compare landing pages of the new "CBQs - case study & competency" ad group and the older "CBQ packs - competency and case study" group (overlapping keywords).
  2. **GSC:** retry indexing for chemical-reactions-and-equations (`[FU-GSC-CHEM-REACTIONS-RETRY]`); watch the CBQ hub and the chapters requested.
  3. **Activation:** owner to choose the plan for `[FU-ACTIVATION-ONE-MINUTE]` (a YouTube sign-up should get one answer graded in the first minute). Baselines: 951 sign-ups, 14 active, day-2 return 11%.
  4. **YouTube Demand Gen** is in a learning phase on the Purchases goal; read the traffic drop (636 per 24 h) with that in mind before changing budgets.
  5. **MISTAKE-CALC-1 `#1399`:** trunk baseline, golden case, then a two-surface live verify (CLAUDE.md section 4a) before any merge.
  6. The test follow-ups: `[FU-TUTOR-STEMS-E2E-TEST]`, `[FU-ME-V7-VACUOUS-ABSENCE]`, `[FU-TUTOR-STEMS-SUBPART]`, `[FU-ADMIN-FUNNEL-STALE]`.
  7. Earlier lists (owner purchase test `[FU-PACK-CREDIT-LIVE-TEST]`, `[FU-TUTOR-HINGLISH-DETECTOR-TOKENS]`, `[FU-TUTOR-CHAPTER-WEIGHTAGE]`) stand.
- **Standing for builders [coordinator]:** CI is green on trunk; do not admin-merge on a red run (owner goal, from `#1428`). The CBQ pages order is Premium, pack, free.
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-30 (daily add-on to #1416) - #1417 - #1418 - AFTER #1417 - #1418 (docs builder, CLAUDE.md section 10)

*(Adds to the 2026-10-29 (daily, part 2) block below; its owner items stand, except that the tutor live-verify (item 2) was done: see below.)* Trunk at writing: **`d6180717`** (`d6180717636d36ebf53b1012f363d8e4ecd20c5d`, = `#1418`) [git/gh].

- **Done [git/gh]:** `#1417` TUTOR-MIND-2 and `#1418` TUTOR-MIND-3 (table in CURRENT_STATE). Open: `#1399` MISTAKE-CALC-1 (draft, HELD).
- **Tutor live-verify [coordinator]:** passed on the owner's Premium account, 00:30-02:00 IST on 30 Oct (see CURRENT_STATE).
- **NEXT [coordinator]:** `[FU-TUTOR-HINGLISH-DETECTOR-TOKENS]` (a one-word Hinglish message may still get English) and `[FU-TUTOR-CHAPTER-WEIGHTAGE]` (board weightage could inform "which chapter first"); the rest of the 2026-10-29 (daily, part 2) list stands.
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-29 (daily, part 2) - AFTER #1409 - #1410 - #1411 - #1412 - #1413 - #1414 - #1415 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them.)* Trunk at writing: **`d04bb1e8`** (`d04bb1e8fe1995301ea796d1a5cd5b78f0ebee0a`, = `#1415`) [git/gh]. Facts marked **[coordinator]** come from the coordinator's dispatch spec.

- **Done [git/gh]:** seven product PRs (table in the CURRENT_STATE 2026-10-29 (daily, part 2) block). Open: `#1399` MISTAKE-CALC-1 (draft, HELD).
- **NEXT, in order [coordinator]:**
  1. **Owner live-verify of the money path:** from `/pricing`, signed out, tap a pack, Buy, sign in, checkout opens once; then paid Premium on `/pricing` sees the packs and can buy (`#1412`, `#1414`).
  2. **Owner live-verify of the tutor** (`#1415`), the six checks in the PR body; in particular "Am I improving here?" must match Topic Hub's before-to-now.
  3. **Funnel baselines shift from 30 Oct:** `pack_view` now carries `surface` pricing or packs (`[FU-PACKVIEW-SURFACE]`); read the pack funnel by surface, not against the old totals.
  4. The ads from earlier blocks (budgets, `[FU-ADS-BUDGET-CLICKS-29OCT]`) and the thinking-cap read stand unchanged; item list in the 2026-10-29 (daily) block.
  5. **MISTAKE-CALC-1 `#1399`:** trunk baseline, golden case, then a two-surface live verify (CLAUDE.md section 4a) before any merge.
  6. Owner purchase test of PACK-CREDIT-1 (`[FU-PACK-CREDIT-LIVE-TEST]`) is still open; it can now be done from `/pricing`.
  7. The follow-ups in the 2026-10-29 (daily, part 2) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Standing for builders [coordinator]:** a price or pack link goes to `/pricing#packs`; `/packs` stays only as the ad landing and `#my-packs`. The tutor brief carries only figures that Topic Hub or Me also show.
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-29 (daily) - AFTER #1405 - #1406 - #1407 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them.)* Trunk at writing: **`001dcea5`** (`001dcea59d6ae7dbe865ffdbbede9b96ac40c918`, = `#1407`) [git/gh]. Facts marked **[coordinator]** come from the coordinator's dispatch spec.

- **Done [git/gh]:** three product PRs (table in the CURRENT_STATE 2026-10-29 block). Open: `#1399` MISTAKE-CALC-1 (draft, HELD).
- **NEXT, in order [coordinator]:**
  1. **Owner clicks the ads budgets** (needs "Confirm it's you"): YouTube Students to Rs 2,500, PDF Packs to Rs 1,500.
  2. **Read the thinking-cap result** (laptop ledgers in `C:\Users\Chetan\lt-ledger`) under the 28 Oct ship rule; ship nothing unless every quality metric is at least min(T0a, T0b).
  3. **Measure production grading speed** from the `[grade-timing]` job lines (the 45 s abort finding was the eval's synchronous path, not production: `[FU-GRADING-CHUNK-45S-ABORTS]` CORRECTED).
  4. **MISTAKE-CALC-1 `#1399`:** run the trunk baseline (`[FU-MISTAKE-CALC-1-BASELINE]`), then its golden case and a two-surface live verify (CLAUDE.md section 4a) before any merge.
  5. **Owner purchase test** of PACK-CREDIT-1 (`[FU-PACK-CREDIT-LIVE-TEST]`) is still open.
  6. The follow-ups in the 2026-10-29 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Ad ladder [owner + data, coordinator]:** tap CBQ practice first, then Check and Improve (only 11 of 414 sign-ups graded a written answer). Ad images are product shots with no overlaid text.
- **Doc-only note:** this PR touches only `handoff/`.

## 2026-10-28 (daily) - AFTER #1381 - #1382 - #1384 - #1383 - #1385 - #1388 - #1390 - #1389 - #1386 - #1393 - #1387 - #1391 - #1392 - #1394 - #1395 - #1396 - #1397 - #1398 - #1401 - #1400 - #1402 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The NEXT list of the 2026-10-25 (daily, part 2) block is superseded by this one for items 4 and 5 (sitelinks and founder line are built).)* Trunk at writing: **`93880249`** (`938802497face3404f1cfe1ca131c63391ec722f`, = `#1402`) [git/gh]. Facts marked **[coordinator]** come from the coordinator's dispatch spec.

- **Done [git/gh]:** twenty-one product PRs (table in the CURRENT_STATE 2026-10-28 block). Open: `#1399` MISTAKE-CALC-1 (draft).
- **NEXT, in order [coordinator]:**
  1. **Read the thinking-cap result** (clean rerun running unattended since 12:32 IST 28 Oct on the owner's laptop; output `C:\Users\Chetan\lt-ledger\compare2.md`, log `run-full2.log`, ledgers `TC2.*.jsonl`; check the ledgers have no 429 and that the judge finished before trusting it). Ship rule: a cap passes only if EVERY quality metric is at least min(T0a, T0b) and the invariants match; otherwise ship nothing. Original wording: **Finish the thinking-cap smaller test** (today x2, cap 2048; coordinator on the owner's laptop in `C:\Users\Chetan\lt-eval`, never the project folder), read `compare.md`, decide. Ship the LOWEST passing cap via `modelConfig` `DEFAULT_GRADING_THINKING_BUDGET` only with zero grading-quality loss, uniform product-wide ("grading has to be CBSE-examiner-like, no compromise"), then a two-surface live verify.
  2. **Merge `#1399` MISTAKE-CALC-1** after its golden case `GS-M-LCM-final-slip` passes in the paid live golden run and a live verify on Check & Improve single plus a Worksheet / Quick Practice typed answer (two surfaces, one on the path the defect was not reported on, per CLAUDE.md section 4a; one surface is PARTIAL).
  3. **Read Speed Insights and the `[grade-timing]` lines** after a day of traffic (`[FU-SPEED-INSIGHTS-READ]`, `[FU-GRADING-CHUNK-45S-ABORTS]`).
  4. **Owner purchase test** of PACK-CREDIT-1: a real Rs 49 pack, then the Board Pass inside 7 days (`[FU-PACK-CREDIT-LIVE-TEST]`); only then consider turning `PACK_CREDIT_LIVE` on.
  5. The follow-ups in the 2026-10-28 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Owner ruling reminder [coordinator]:** "there is no next or this week, we have to do all of this" - the limits/walls plan A/B/C is built now; D separately.
- **Ads [coordinator]:** make a horizontal (16:9) and a square (1:1) cut of each live Short (Navratri, Message 01, CBQ + PreBoards, CBQ 3-Step) and add them to the same ads; that is the only thing Google still lists for "Excellent" (`[FU-ADS-VIDEO-FORMATS]`). Check `engaged_5min` records conversions in Ads within 48 h (`[FU-ENGAGED5-IMPORT-CHECK]`).
- **Owner-side [coordinator]:** make the repo private after the session; Ads balance top-up, pause Meta until in-app sign-in is measured (`[FU-OWNER-ADS]`); the checks listed as OWED in earlier blocks stand.
- **Standing for builders [coordinator]:** establish the cause before the fix; grep the whole claim family when changing copy; any grading-behaviour lane enumerates all six surfaces and live-verifies two.
- **Follow-ups found:** the 2026-10-28 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-25 (daily, part 2) - AFTER #1367 - #1370 - #1372 - #1371 - #1369 - #1368 - #1373 - #1374 - #1375 - #1376 - #1377 - #1378 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The NEXT list in the 2026-10-25 (daily) block is superseded by this one for items 1 and 2: the packs and the ask-copy lane are built.)* Trunk at writing: **`962a4ccc`** (`962a4ccc5f49fcd290531159cdf6d7966de91af6`, = `#1378`) [git/gh]. Facts marked **[coordinator]** come from the session handoff `HANDOFF_COFOUNDER_SESSION_2026-10-25_NIGHT.md`.

- **Done [git/gh]:** twelve product PRs, `#1367` to `#1378` (table in the CURRENT_STATE 2026-10-25 part 2 block). PDF packs are live (flags on, first purchase succeeded); the four ask-copy items are built (`#1370`).
- **NEXT, in order [coordinator]:**
  1. **Confirm `#1378` is live:** the `/packs` h1 should read "Every question. Worked solutions." Then request indexing of `/packs` in Search Console (Bing gets it through IndexNow).
  2. **Ads health check, day 1:** ads approved or any disapproval (misrepresentation, trademark "IIT")? Impressions and clicks per ad group; the search terms report (add negatives, promote converting terms to exact match); did the owner's Rs 49 test conversion arrive in GA4 and Ads within 24-48 h?
  3. **Watch the first pack sales:** admin activity (`pack_entry_click`, `begin_checkout` for a pack, `purchase`), the Razorpay dashboard, replies at support@lazytopper.com. Judge the Search campaign after 7 days (Rs 500 or less per pack sold: raise to Rs 1,000/day; Rs 3,500 spent with 0 sales: pause and look at `/packs` first; the 8 Nov kill rule stands).
  4. **Cheap conversion win:** wire the ad sitelinks (`?pack=chapter|mock|subject|bundle`, `?view=sample`, `?mock=`) so they open the right pop-up (`[FU-PACKS-SITELINK-QUERY]`).
  5. **Founder line** "Made by an IITian (IIT Kanpur)" on `/packs` and `/pricing` to back the ad claim (`[FU-PACKS-FOUNDER-LINE]`).
  6. **Step-mark the remaining about 1,875 B-E bank rows**, then flip the copy back to "every question step-marked" across ads, `/packs` and creatives (the variant is ready) (`[FU-STEPMARK-REMAINING-1875]`).
  7. Later: Basic (241) mock pack (`[FU-PACKS-BASIC-241-MOCK]`), Phase-2 mock pack in April 2027 (`[FU-PACKS-PHASE2-MOCK]`), the about 4 missing figures (`[FU-PACKS-MISSING-FIGURES]`), the PERF-3 reduction lane (`[FU-PERF3-BUDGET]`), the pass-differentiation line on `/pricing` (`[FU-PACKS-PASS-DIFFERENTIATION]`), `[FU-CHECKOUT-HELP-PACK-PAID-FLAG]`, and the Rs 99 answer-check pack (`[FU-PACK-99-1]`, after the limits and packs settle).
- **Owner-side [coordinator]:** make the repo private; open one downloaded PDF and confirm the name + email watermark; buy Resend Pro when needed (check at every session start); the GA4 limits-activity check on 26 Oct; the YouTube spend decision is his (left at Rs 3,500/day); answer whether "Made by an IITian" goes on the social creatives. The checks listed as OWED in earlier blocks stand (`[FU-LIMITS-LIVE-OWED]`).
- **Standing for builders [coordinator]:** Search ad images must be clean product shots (Google rejects text or price overlays); keep selling lines in headlines. Copy claims hide in many places: grep the whole claim family (PackDialog, ledes, alt text), not only the listed lines. Never imply IIT endorsement. Every product change must work on desktop, mobile and all sizes; always a fresh independent review before switching on anything that gates money or access.
- **Follow-ups found:** the 2026-10-25 (daily, part 2) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-25 (daily) - AFTER #1354 - #1355 - #1357 - #1356 - #1358 - #1359 - #1362 - #1364 - #1360 - #1361 - #1363 - #1366 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them.)* Trunk at writing: **`c9ca2744`** (`c9ca2744b8b0836dcb9fd23ff336df8b1d3f35ca`, = `#1366`) [git/gh]. Facts marked **[coordinator]** come from the session handoff `HANDOFF_COFOUNDER_SESSION_2026-10-25_PM.md` and `FOLLOWUPS_2026-10-25.md`.

- **Done [git/gh]:** twelve product PRs, `#1354` to `#1366` (table in the CURRENT_STATE 2026-10-25 block). Limits are switched ON (25 Oct); `#1366` (`c9ca2744`) fixed the client hooks that skipped TRIAL students; live-verified on Quick Practice only, with a phone check, a Basic account and a Check & Improve / worksheet limit still owed (`[FU-LIMITS-LIVE-OWED]`).
- **NEXT, in order [coordinator]:**
  1. **PDF packs on sale by 27 Oct at the latest** (owner: "it has to start soon"), per `claude/LazyTopper_PDF-PACKS-PLAN_v1.0_2026-10-25.md`. **Measure solution coverage first** (the bank has 10,694 questions in 26 chapters; promise only what is measured). 4 SKUs: Chapter Rs 49, Full Mock Rs 99, Subject Rs 199, Board Bundle Rs 299; all watermarked; all credited to the Pass within 7 days. Razorpay one-time orders on the existing rails, a "My packs" signed download page, and the PDF rebrand (mock-up first, `[FU-PDF-REDESIGN-1]`), /pricing and a new prerendered /packs page, terms and refund wording, llms.txt, a Search ad group and a YouTube Short. If time is short ship the Chapter Pack and the Board Bundle first. /pricing must show the packs. All repo questions are included, no tagging.
  2. **The ask-copy lane** (ONE PR, four items): `[FU-TUTOR-PREMIUM-CARD-COPY]`, `[FU-UPGRADE-SHEET-TRIAL-TITLE]`, `[FU-UPGRADE-LINE-MCQ-COPY]`, `[FU-TRIAL-CTA-ON-ASK]`.
  3. **Ads switch-over** (needs the owner's OK at each step): mark `engaged_5min` a GA4 key event and import it as the primary ads conversion (keep `engaged_10min` secondary); Maximise conversions; budgets YouTube about Rs 1,500/day, Search about Rs 1,200/day; Meta parents test Rs 500/day for 7 days. **8 Nov kill rule:** if ads cost more than Rs 1,500 per checkout started, or there are 0 checkouts, pause all paid ads. Judge weekly on engaged sessions and checkouts per rupee.
  4. **Rs 99 answer-check pack** (`[FU-PACK-99-1]`) after the limits have run a few days.
  5. **Watch the first days** of limits, emails and the ask: admin activity (`trial_end_screen_*`, `scorecard_upgrade_*`, `download_limit_*`, `grade_limit_*`, `begin_checkout`, Razorpay), Resend daily counts, replies at support@lazytopper.com.
- **Owner-side [coordinator]:** buy Resend's paid plan when usage needs it (check at every session start); the checks listed as OWED in the CURRENT_STATE block.
- **Standing for builders [coordinator]:** every product change must work on desktop, mobile and all sizes; never touch `C:\Projects\Lazytopper-Production`; always a fresh independent review before switching on anything that gates money or access; measure the PERF-3 entry build with the flag ON as well as off.
- **Follow-ups found:** the 2026-10-25 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-24 (daily, part 5) - AFTER #1350 - #1351 - #1352 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. `#1352` merged at 25 Oct 01:23 IST, after midnight, and is recorded here as part 5 of the 24 Oct working day.)* Facts marked **[git/gh]** were re-read from the GitHub REST API and the squash commits while writing; **[docs-builder-curl]** were fetched from www with `curl` while writing; **[coordinator]** come from the cofounder's message and the lane spec.

- **Done [git/gh]:** `#1350` LLMS-PAY-1 at 24 Oct 22:47 IST (squash `a1f1e4a5`), `#1351` SETTINGS-USAGE-1 at 23:46 IST (`e17338b1`), `#1352` PRIVACY-DPDP-1 at 25 Oct 01:23 IST (`ee798974`, trunk). `/version.json` = `ee798974dea97d655306c2f97f6c8c95916ed100` when re-read for this commit, so all three are in the served website build [docs-builder-curl].
- **No product PR is open at writing [git/gh]** (only the report-only audits `#960`, `#963`, both draft).
- **PARKED [coordinator]:** ACCURACY-1 (publish a human-vs-LazyTopper marking accuracy study) waits for about 30 answers marked by the owner or a teacher (`[FU-ACCURACY-1]`). Do not start it without them; a study on invented marks would be fake data.
- **Owner-side asks [coordinator]:** (1) confirm how long a phone-uploaded answer photo is kept before account deletion and whether that is bounded; if bounded, the privacy page should say so (`[FU-PRIVACY-PHOTO-RETENTION]`, the code does not state it); (2) when a student answers "Yes" on "Was this useful?", ask for a genuine public review, never a seeded one (`[FU-REVIEWS-REAL]`).
- **Engineering follow-up [coordinator]:** `MistakeIntelCard.miVoice.test.tsx` failed once in a CI shard and passed on re-run: find the order or timing dependence (`[FU-MIVOICE-FLAKY]`).
- **Owner live checks OWED [coordinator]:** unchanged from part 4 and none new; the cofounder live-checked `#1351` and `#1352` at 320-1280.
- **Held, unchanged [coordinator]:** sending ad sign-ups to Home stays HELD. The repo reads public [git/gh]; do not flip it without a fresh owner word (`[FU-SKILL-BOOTSTRAP-PRIVATE]` still open).
- **Follow-ups found:** `[FU-MIVOICE-FLAKY]`, `[FU-ACCURACY-1]`, `[FU-PRIVACY-PHOTO-RETENTION]`, `[FU-REVIEWS-REAL]`: the 2026-10-24 (daily, part 5) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`. The queues in the part 4 and earlier blocks are unchanged.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10). Every product change must work at every screen size (owner ruling 23:36 IST).

## 2026-10-24 (daily, part 4) - AFTER #1347 - #1348 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. It supersedes the part 3 line "No product PR is open at writing": `#1347` and `#1348` merged after it.)* Facts marked **[git/gh]** were re-read from the GitHub REST API and the squash commits while writing; **[docs-builder-curl]** were fetched from www with `curl` while writing; **[coordinator]** come from the cofounder's message and the lane spec.

- **Done [git/gh]:** `#1347` CI-SOFT-1 at 24 Oct 20:25 IST (squash `8f910775`) and `#1348` CI-SOFT-1b at 20:46 IST (squash `8f8b0a5a`, trunk). `/version.json` = `8f8b0a5a7a29990cfcac7d90ff7cb2a777f07128` (= `#1348`, trunk) when re-read for this commit, so both are in the served website build [docs-builder-curl].
- **No product PR is open at writing [git/gh]** (only the report-only audits `#960`, `#963`, both draft).
- **MEASURE (the next real work on this feature) [coordinator]:** read `ci_demo_shown | pick | result | check_own | another | close` taps -> first real check -> trial -> paid, after about one week. Baseline: 1 real check / 57 sign-ups (24 Oct). Add the `ci_demo_*` names to the admin funnel read first (`[FU-CIDEMO-MEASURE]`). A card that gets taps but no `ci_demo_check_own` is not working; judge it on the real check, not the taps.
- **Owner live checks OWED [coordinator]:** (1) a brand-new sign-up from the ad URL on a phone -> the sample card, not the full-screen Byte; (2) iPhone: "Check my own answer" raises the keyboard (`[FU-CIDEMO-IOS-KEYBOARD]`). Plus the four owed in part 3, unchanged.
- **Held, unchanged [coordinator]:** the idea to send ad sign-ups to Home stays HELD (CI-SOFT-1 wants them on Check & Improve).
- **Owner-directed [coordinator]:** the 24 Oct 16:23 IST ruling (repo PRIVATE once all PRs merge, then the next-cofounder-session handoff) is NOT carried out at writing: the repo reads public [git/gh] and the owner said "git is public" at 19:52 IST. Do not flip it without a fresh owner word. `[FU-SKILL-BOOTSTRAP-PRIVATE]`: the cofounder skill bootstrap reads the repo anonymously and works only while it is public.
- **Follow-ups found:** `[FU-CIDEMO-SIGNEDIN-LIVE]`, `[FU-CIDEMO-IOS-KEYBOARD]`, `[FU-CIDEMO-MEASURE]`, `[FU-CIDEMO-SUMMARY-HALF-STEP]` (narrowed), `[FU-CIDEMO-AUTOCLOSE-TEST]`, `[FU-CIDEMO-CSS-HYGIENE-TEST]`, `[FU-CIDEMO-CLOSED-TAB-SCOPE]` (accepted trade-off), `[FU-SKILL-BOOTSTRAP-PRIVATE]` (still open): the 2026-10-24 (daily, part 4) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`. The queues in the part 3 and earlier blocks are unchanged.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-24 (daily, part 3) - AFTER #1345 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. It supersedes the part 2 lines that call FEEDBACK-NUDGE-1 in flight: it merged as `#1345`.)* Facts marked **[git/gh]** were re-read from the GitHub REST API and the squash commit while writing; **[docs-builder-curl]** were fetched from www with `curl` while writing; **[coordinator]** come from the cofounder's message (measurements, follow-ups, the owner's 16:23 IST ruling).

- **Done [git/gh]:** `#1345` FEEDBACK-NUDGE-1 at 24 Oct 16:33 IST, trunk `01376a2c`. `/version.json` = `01376a2c1ec00cb8780cf3c884459d4cbcb74adb` (= `#1345`, trunk) when re-read for this commit (it read `f897f020` right after the merge), so `#1345` is in the served website build.
- **No product PR is open at writing [git/gh]** (only the report-only audits `#960`, `#963`).
- **Owner-directed [coordinator]:** (1) the repo goes PRIVATE once all PRs merge (owner ruling 24 Oct 16:23 IST; the API read `private: false` at writing); the cofounder flips visibility AFTER this docs PR merges, and the docs builder does not. (2) Then prepare the handoff to the next cofounder session. Docs-builder note, not a ruling: when flipping, check anything that reads the repo anonymously (codeload / raw links in the project instructions, Vercel and CI integrations) needs authenticated access.
- **Owner live checks OWED:** (1) fresh sign-up on a phone -> Home with Byte "Check one answer" first -> tap -> Check & Improve ready; (2) Settings -> Delete my account -> its confirm step appears (do not delete); (3) `#1342`: first Quick Practice set on a new account -> the "Was this useful?" card -> each answer; (4) `#1345`: close the upgrade sheet on a real phone while signed in -> the card slides up with Ziggy; a second session in the same tab after three mascot appearances shows it plain.
- **Follow-ups found:** `[FU-NUDGE-HOST-ZIGGY-TEST]`, `[FU-NUDGE-STALE-COMMENT]`, `[FU-VIEWPORT-FIT-COVER]`, `[FU-NUDGE-LANDSCAPE]`, `[FU-PKG-DUP-MATRIX-KEY]`: the 2026-10-24 (daily, part 3) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`. The queues in the part 2 and earlier blocks (laptop branches/worktrees for the owner, WS-LINK-1, content, Decision D, TOPUP-1 part 2 and the rest) are unchanged.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-24 (daily, part 2) - AFTER #1337 - #1343 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. MOMENTS-3, queue item 2 of the earlier 24 Oct block, is done: `#1341`. The earlier block's laptop item 1 is partly done: the 26 half-removed worktree folders are gone.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the cofounder's afternoon handoff note.

- **Done [git/gh]:** seven product merges after `#1336`, all on 24 Oct IST: `#1337`, `#1339`, `#1338`, `#1340`, `#1343`, `#1341`, `#1342`. Last: FEEDBACK-2 `#1342` at 24 Oct 16:09 IST, trunk `f897f020`. `/version.json` = `f897f020` when re-read for this commit (it still read `3c86696a` right after the merge) **[docs-builder-curl]**.
- **In flight [coordinator]:** FEEDBACK-NUDGE-1 - started after the owner's 16:00 IST ruling: the "help us improve" card stays at the bottom and gets a slide-up + Ziggy. No PR at writing. **`#1342` is merged; Railway deploys with the merge (21 new activity names on the server allowlist), so a Vercel client that sends them before Railway is live loses the whole batch (`[FU-CI-ONE-FEEDBACK-BATCH]`).**
- **Owner live checks OWED [coordinator]:**
  1. Fresh sign-up on a phone -> Home with Byte, "Check one answer" first -> tap -> Check & Improve ready (Claude cannot create accounts).
  2. Settings -> Delete my account -> its confirm step appears (do not delete).
  3. `#1342` is merged: finish a first Quick Practice set on a new account (390 px phone and desktop) -> the card -> try each answer; each button lands on the right page with a way back; "Marks felt wrong" on a set with a missed MCQ opens that question; the note saves; Ziggy does not double up with the scorecard's own.
- **Laptop (owner, git data of the project folder) [coordinator]:** the project folder `C:\Projects\Lazytopper-Production` must not be touched by Claude at all (owner ruling 8). Left for the owner: delete the 238 merged branch names (`lt_cleanup2.ps1`, list `lt_tipdiff.txt`, in `C:\Users\Chetan\OneDrive\Desktop\diff\`) and unregister the 9 old worktrees. The main checkout still sits at `374593be` with 898 missing tracked files and 81 untracked planning notes (23 Oct handoff section 10).
- **Engineering queue from 23 Oct, still open [coordinator]:** WS-LINK-1; HOTS content review (127 rows); 55 duplicate groups (`[FU-SERVED-DUPLICATE-GROUPS]`); 11 re-files (`[FU-PYQ-RESTORE-A-REFILES-PENDING]`); source-paper recovery; Decision D (`[FU-MCQ-PHOTO-STRICT-PROMPT]`, a GRADING change: both prompt paths, section 4a); TOPUP-1 part 2; founding-price notices; spend dashboard; ops automation; trial emails.
- **Follow-ups found today:** `[FU-FEEDBACK-NOTES-READER]`, `[FU-CI-ONE-FEEDBACK-BATCH]`, `[FU-PR-FOOTER-PROXY]`, `[FU-CI-AUTOFOCUS-CI-BOX]`, `[FU-HANDOVER-STALE-KEY]`, `[FU-BREATHE-FONT-SCALE]`: the 2026-10-24 (daily, part 2) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** builders must run the BROAD related test set, not only their own files; one fresh reviewer per round; no force-push (merge trunk in). The next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10; a daily-docs PR self-merge is allowed, owner ruling 6).

## 2026-10-24 (daily) - AFTER #1321 - #1335 (written by the docs builder of the cofounder session under CLAUDE.md section 10, once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. The 23 Oct open queue items 2, 3, 4 and 7 are done: `#1321`, `#1324`, `#1326`, `#1322`, `#1323`, `#1325`, `#1327`, FRESH-SET-QP (`#1330`) and the reworked `#1328` all merged; item 5, MCQ-TYPE-2, merged as `#1331`.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done [git/gh]:** 14 product merges after `#1329`: `#1321`, `#1324`, `#1325` (23 Oct IST) and `#1322`, `#1326`, `#1333`, `#1332`, `#1330`, `#1327`, `#1328`, `#1335`, `#1334`, `#1323`, `#1331` (24 Oct IST). Last: MCQ-TYPE-2 `#1331` at 24 Oct 03:23 IST, trunk `2cd690f0`. `/version.json` = `2cd690f0` at writing **[docs-builder-curl]**.
- **MCQ-TYPE-2 merged [git/gh]:** `#1331` (`2cd690f0`): right MCQ + flawed working -> amber habit chip at 1/1, logged to MI with 0 marks lost (owner ruling, DECISION_LOG 24 Oct). Golden PASS, changed=0, type=92.2 (floor 85) after the approved re-pin; 0 mark diffs **[coordinator]**. No product PR is open at writing (only the audits `#960`, `#963`).
- **Owner live checks OWED [coordinator]:**
  1. `#1328`: wrong MCQ tap -> Ziggy -> save working -> Finish -> the category shows (mark unchanged); the Finish gate on a set with written questions; the desktop sidebar character steps aside while Ziggy nudges.
  2. `#1330` / `#1327`: two Quick Practice sets in a row differ; two Chapter Tests / Full Mocks / Worksheets in a row differ.
  3. `#1334`: reload mid Chapter Test at 3/3 keeps the count (no "Limit Reached"); the resume screen shows the saved paper; the same for Full Mock.
  4. `#1323` / `#1331`: an MCQ with working in Check & Improve AND Worksheet - right pick + flawed working -> amber habit chip at 1/1, full marks, MI saves it with 0 marks, no change to marks lost / weak areas / wrong-answer list; a right bare letter shows nothing.
- **Next session queue, in order (owner agreed) [coordinator]:**
  1. **Laptop worktree / branch cleanup, in parallel to other work** (scripts and logs in `C:\Users\Chetan\OneDrive\Desktop\diff\`): run `lt_cleanup2.ps1` for the 238 merged-but-tip-differs branches; finish the 26 half-removed unregistered worktree folders; the 9 still-registered worktrees; then refresh the main checkout - copy its 81 untracked planning notes to the diff folder, restore the 898 missing tracked files from git, move it to trunk. (Owner ruling 24 Oct 03:03 IST moved this remainder to the next session.)
  2. **MOMENTS-3** with the mascot personality guide H1-H4 and the owner's "more emotionally appealing, human-like mascot states" (`[FU-MOMENTS-3-EMOTIONS]`).
  3. **WS-LINK-1.**
  4. **Content:** 127 Easy HOTS rows; 55 duplicate groups (`[FU-SERVED-DUPLICATE-GROUPS]`); 11 re-files (`[FU-PYQ-RESTORE-A-REFILES-PENDING]`); source-paper recovery (Acids E, Reproduction C, Life Processes D; SQP-S-ELEC-004 / LP-003 re-tag).
  5. **Decision D** (`[FU-MCQ-PHOTO-STRICT-PROMPT]`): photo-MCQ prompt change so the model quotes working lines, then typed-answer strictness on photos. A GRADING change: draft + before/after golden eval, both prompt paths (section 4a).
  6. **M4 copy; Quick Practice list CLS 0.68; Me / Home wording** (`[FU-ME-HOME-MARKS-WORDING]`).
  7. **Earlier open list:** TOPUP-1 part 2, founding-price notices, spend dashboard, ops automation, trial emails live, small follow-ups.
- **Railway before Vercel:** `#1323` and `#1331` change the server; Railway's deployed version was not read by this writer.
- **Follow-ups:** the 2026-10-24 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-23 (daily) - AFTER #1300 - #1320 (written by the docs builder of the cofounder session under CLAUDE.md section 10, once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. The 22 Oct "in flight" list is done: all nine lanes it named merged on 23 Oct.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done [git/gh]:** 20 product/CI merges (+ #1299, the 22 Oct docs PR, merged 15:49 IST): `#1300`-`#1317`, `#1319`, `#1320`; not `#1318`, a closed throwaway. Last: MCQ-TYPE-1 `#1320` at 22:37 IST, trunk `a2974c99`. `/version.json` = `a2974c99` at writing **[docs-builder-curl]**.
- **Open queue, in priority order [coordinator] [git/gh]:**
  1. **Owner live checks** (`[FU-OWNER-LIVE-MCQ-WORKING-CATEGORY]`, `[FU-OWNER-LIVE-SCORECARD-PHONE]`): one wrong MCQ with written working on Check & Improve single AND on Worksheet - mark 0, a mistake category shown, not "reason not recorded" (`#1320`); the scorecard (Byte / Ziggy slot, Share result) on a real phone (`#1305`, `#1304`).
  2. **Open PRs awaiting the owner (MI):** `#1321` MI-CARELESS-1, `#1324` MI-CARELESS-2, `#1326` MI-CONSISTENCY-1 (the unified MI card, PR 2 of option A; draft at writing, stacked on `#1321` - rebase after `#1321` merges).
  3. **In progress:** `#1322` GUIDE-SCORE-2 (incl. M11 opening the working box), `#1323` MCQ-EXTRACT-1 (draft), `#1325` BANK-RESIDUE-1 (strip marking-scheme residue + guard).
  4. **In progress:** FRESH-SET-QP (no PR at writing) and FRESH-SET-TESTS (`#1327`, open at writing) - "unique set every time" is NOT met on trunk until both land.
  5. **MCQ-TYPE-2** (`[FU-MCQ-TYPE-2-RIGHT-MCQ-FLAWED-WORKING]`): right MCQ + flawed working -> show the category and log it to MI with 0 marks lost (owner ruling 23 Oct). Not yet built; `#1320` left `postprocess.cjs:1221-1222` alone.
  6. **Owner decision:** photo-strict MCQ rule (`[FU-MCQ-PHOTO-STRICT-PROMPT]`) - needs a prompt change + a live golden run.
  7. **QP-WORKING-AFTER-1 rework (`#1328`):** to the owner's 22:48 IST design (DECISION_LOG, this day) - a Finish-session gate for subjective questions with no saved working (upload / type / save, or "Skip — show my scorecard"); Ziggy prompts SAVE once working is typed or uploaded; no grading of working after the final scorecard. The "shown, not recorded" rule is rejected **[coordinator]**.
  8. **Owner:** delete the throwaway branch `ci/ci-agg-1-proof-throwaway` (still present at writing, `0cc4026e`) [git/gh] (`[FU-CI-AGG-THROWAWAY-BRANCH]`).
  9. **Repo visibility: nothing owed.** The owner made the repo PUBLIC on 23 Oct **[coordinator]**, superseding the 22 Oct "stays private" ruling and the 22 Oct block's "set it back to private" item; the API reads `private: false` [git/gh].
- **Railway before Vercel [git/gh]:** `#1304` adds `scorecard_share` to the server activity allowlist (`[FU-GUIDE1-DEPLOY-GAP]`); Railway's deployed version was not read by this writer.
- **Follow-ups:** the 2026-10-23 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-22 (daily) - AFTER #1285 - #1298 (written by the docs builder of the cofounder session under CLAUDE.md section 10, once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. The 20-21 Oct "keep the guide 50/50 for 2 weeks, then roll out" item is REPLACED: the owner ended the A/B on 22 Oct 23:25 IST - see DECISION_LOG, this day.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done [git/gh]:** `#1285` - `#1298` (fourteen PRs, all merged 22 Oct IST; the last, FILTER-FIX-1 `#1298`, at 23:39 IST). `/version.json` = `6fe85765` at writing **[docs-builder-curl]**.
- **In flight (builders running; no PR open for any of them at writing - the only open PRs are the report-only audits `#960` and `#963`) [coordinator] [git/gh]:**
  1. **PYQ-RESTORE-A** - 94 recoverable PYQs + Science re-filing.
  2. **PYQ-RESTORE-B** - 84 PYQs from official papers + the 2025 Triangles file (Pythagoras / area-of-similar-triangles proofs OUT; BPT / similarity proofs IN). Figures: reuse by file name, else crop from the official paper page.
  3. **GUIDE-ALL-1** - Byte guides every student (the A/B is over).
  4. **GUIDE-SCORE-1** - the characters on every scorecard.
  5. **GUIDE-PAGES-1** - limit screen, test / worksheet / mock entry, Exam Trends (takes over `[FU-MOMENTS-M7-AFTER-1286]`).
  6. **GUIDE-FILTER-1** - the filter explainer; also fixes `[FU-FILTER-DEEPLINK-ZERO-PRESET]`.
  7. **SHARE-CARD-1** - a shareable scorecard with MI + mascots.
  8. **COMPANION-1** - companion emotions / moments (moment approval delegated to the cofounder).
  9. **QP-CONCEPT-1** - `[FU-QP-CONCEPT-HINTS-REORDER-ONLY]`.
  (The dispatch counts "nine lanes plus QP-CONCEPT-1"; it names the eight above plus QP-CONCEPT-1, and no further lane is invented here.)
- **Owner:**
  1. **Repo visibility.** The ruling (22 Oct) is PRIVATE permanently, but the GitHub API reads `private: false` at writing [git/gh]. Set it back to private once this PR's CI has run (on 21 Oct `#1284` recorded that its CI needed the repo public). The CI move to Ubicloud runners stays parked (signed up, billing not added).
  2. Confirm the first OPS-REPORT-1 email arrived (23 Oct 08:00 IST) with real numbers - not checked by this writer.
  3. Send yourself one real trial email; trial emails stay dry-run until then.
  4. Live checks owed (from the PR bodies) [git/gh]: the `#1286` payment round-trip and share sheet on a real Android phone and iPhone; a `#1294` parent result page opened from a saved C&I result; `#1295` a narrow set on a thin chapter with no `/api/more-like-this` / `/api/ai-questions` request in the network tab; `#1297` / `#1298` a Topic Hub concept row and a Weak Area difficulty link; `#1288` a real `/highly-probable/10/Science` ad landing; `#1292` Byte's Chapter Test and worksheet options on Home and the Practice hub; the `#1289` moments list.
  5. Re-test the Real Numbers Proof page signed in (`[FU-RN-PROOF-SIGNEDIN-LOADING]`).
  6. Re-request indexing of `/for-parents` on Google and Bing: `#1289` (M11b) re-stamped its prerender and lastmod to 2026-10-22 [git/gh].
  7. Top-ups stay dark until `TOPUP_ENABLED=1` (with `FAIR_USE_ENFORCE_ALL_AI=1`, and `FAIR_USE_ENFORCE=1` confirmed) - the `#1291` PR body's list; not re-read here.
- **Follow-ups:** the 2026-10-22 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-20 (daily, part 2) - AFTER #1277 - #1283 (written by the docs builder of the cofounder session under CLAUDE.md section 10, once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. The 20 Oct daily block (`#1276`) covered `#1273`-`#1275` only; this part covers the seven guide / parents PRs merged after it.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done [git/gh]:** GUIDE-1 `#1277`, RIG-2 `#1278`, PREVIEW-1 `#1279`, MI-VOICE-1 `#1280`, GUIDE-PUBLIC-1 `#1281`, MUMMY-1 `#1282`, PARENTS-NAV-1 `#1283` (the last merged 21 Oct 00:15 IST). `/version.json` = `1c8e9d70` at writing **[docs-builder-curl]**.
- **Next (queued, in order) [coordinator]:**
  1. **MUTE-1 + SCORECARD-VOICE together** - pending the owner's OK on the student-journey plan (21 Oct). MUTE-1 carries the owner ruling "mute saved per DEVICE" (DECISION_LOG, this part).
  2. **EXAM-MOMENTS.**
  3. **NAVIGATE.**
  4. **ME-VOICE + mobile MI** - needs `[FU-MOBILE-MI-REAL-DATA]` first.
  5. **JOURNEY.**
  6. **Tutor face / pricing.**
- **Owner:**
  1. Confirm the repo is PRIVATE after this PR (it must be flipped public for this PR's CI).
  2. Top up the Google Ads balance (`[FU-ADS-BALANCE-LOW]`, still owed).
  3. Re-submit `/for-parents` on Bing after `#1283` (Bing Webmaster failed to load 21 Oct 00:15 IST); Google was re-requested after `#1282` and `#1283`, Bing after `#1282` only **[coordinator]**.
  4. Re-read the guide A/B after a week; keep the 50/50 for 2 weeks, then roll out (DECISION_LOG, this part). Note `[FU-GUIDE1-DEPLOY-GAP]` and `[FU-GUIDE-EVENTS-NOT-SERVER]` when reading it.
- **Owner decisions owed:** `[FU-ADMIN-READONLY-ROLE]` (the partner has full admin); `[FU-MIVOICE-CARELESS-FOLDS-CALCULATION]` (shipped MI-VOICE copy vs the 20 Oct "four mistake types" ruling). Parents ad budget: still PARKED.
- **Follow-ups:** the 2026-10-20 (daily, part 2) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-20 (daily) - AFTER #1273, #1275, #1274 (written by the docs builder of the cofounder session under CLAUDE.md section 10, once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. CI-COST-3 `#1271`, listed as "open" in the 19 Oct daily block, merged on 19 Oct at `e027751f` [git/gh]. `[FU-CI-CLOCK-LEGS-INVESTIGATE]` is DEFERRED by the owner as a separate repo task.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done today [git/gh]:** MEASURE-1 `#1273`, MOBILE-FIT-1 `#1275`, FIRST-FEEDBACK-1 `#1274`. `/version.json` = `482c0ddb` at writing **[docs-builder-curl]**.
- **Owner, live checks owed:**
  1. Vercel Events and GA4 Realtime show `engaged_visit` and `first_graded`.
  2. Deploy the server to Railway (`#1274` adds 5 activity names to `ACTIVITY_EVENTS`). Then, on a fresh phone account: Start-here set -> scorecard -> "Was this useful?" appears once -> tap -> the admin student detail shows the answer.
  3. `/notes/trigonometry` on Android Chrome: nothing cut on the right.
  4. Re-request indexing for the changed notes pages on Google and Bing.
- **Owner decisions owed:** `[FU-DUSSEHRA-UTM]` with the Dussehra wind-down (Wed 21 Oct); `[FU-CBQ-SEARCH-BUDGET]` (separate CBQ Search campaign at INR 300-400 / day); the Ads balance top-up after the funnel is settled (`[FU-ADS-BALANCE-LOW]`); the parents budget decision is PARKED. Confirm the repo is PRIVATE after this PR.
- **Analytics setup (owner, GA4 / Ads):** `[FU-MEASURE-GA4-KEYEVENT]`.
- **Not queued:** no FIRST-MINUTE build task (owner ruling 20 Oct; see DECISION_LOG).
- **Follow-ups:** the 2026-10-20 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10).

## 2026-10-19 (daily) - AFTER #1265 - #1270 (written by the docs builder of the cofounder session under CLAUDE.md section 10, now once a day)

*(The owner items of every block below stand unchanged, except where this block narrows them. The "Owner ruling owed" item `[FU-OGSVG-FAKE-REVIEWS]` of the #1261-#1263 block is DONE by #1269. Its "repo back to private" note no longer holds: the repo is PUBLIC at writing by owner ruling 19 Oct, to return PRIVATE when the day's PRs are done.)* Facts marked **[git/gh]** were re-read while writing; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

- **Done today [git/gh]:** CI-COST-2 `#1265`, PAY-STATUS-1 `#1266`, START-HERE-ONE-TAP-1 `#1267`, PARENTS-CTA-1 `#1268`, HYGIENE-2 `#1269`, PAY-RECOVER-1 `#1270`. `/version.json` = `1b4bc035` **[docs-builder-curl]**.
- **Owner, now:** return the repo to PRIVATE once the day's PRs are done. Ads (not code): Search v2 budget INR 1,000 -> 600; point Search "Parents" ads at `/for-parents` **[coordinator]**.
- **Owner, live checks owed:** (1) `/for-parents` on a phone: "Check one answer free" -> `/check-improve` shows "Back to parents page"; "See pricing" opens `/pricing`. (2) Start here: one tap launches five questions (inline card and focused surface). (3) A real payment, and if possible one where verify errors after the signed success: the page must say "Checking your payment…", never "failed", and Premium must arrive. (4) GA4 Realtime from an `/admin`-marked browser shows the owner's hits as internal.
- **Next (queued, in order) [coordinator]:** CI-COST-3 - docs-only skip for Golden Eval / search-ping / State Board post-merge (branch `feat/desktop-pr-ci-cost-3`; PR `#1271` open, not merged at writing [git/gh]). PAYWALL-PAY-1 - lock screen offers "Pay", "Share QR code" (QR forwardable to WhatsApp via `navigator.share` files) and "Forward link to parents"; never the word "Ask"; relabel `AskParents`. Parent pay switch-on (ops). PURCHASE-CONV-1. The "Not now -> ask the tutor" follow-up.
- **Investigate:** `[FU-CI-CLOCK-LEGS-INVESTIGATE]` - the owner calls ~50 min per PR run waste; about half is the 2030 / IST-midnight clock legs.
- **Follow-ups:** the 2026-10-19 (daily) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
- **Process:** the next handoff is ONE docs PR at the end of the next day with merges (CLAUDE.md section 10, amended 19 Oct).

## 2026-10-19 - AFTER #1261 + #1262 HIDE8-FIG8-1 AND #1263 LOGO-1 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The #1259 block's "Next (bank content, small lane)" `[FU-REFILE-PYQ2026-BLOCKED-R]` is superseded by the owner ruling of 19 Oct 07:08 IST: the 3 rows are withheld (WRONG-CHAPTER), not re-filed, and the re-file is now `[FU-HIDE8-REFILE-3]`. Its K-OR-STEP-LABELS item is done by #1262; the CHEMRXN-021 half of its NITS item is done by #1261. Its "repo back to private" item is done: the repo is PRIVATE at writing [git/gh].)* Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merges (the coordinator's message, 19 Oct); **[reviewer]** facts come from the independent reviews as relayed in that message; **[docs-builder-curl]** facts were fetched from www while writing.

- **Done:** HIDE8-FIG8-1 Part B (`#1261`, `46e685de`): 7 official marking-scheme drawings in 6 PYQ solutions, review PASS **[reviewer]**, live **[cofounder-verified]**. HIDE8-FIG8-1 Part A (`#1262`, `acd94951`): 3 wrong-chapter rows withheld, 5 rows' step marks per scheme, served 10580 -> 10577, review FAIL -> 2 must-fixes -> PASS **[reviewer]**, live **[cofounder-verified]**. LOGO-1 (`#1263`, `e307f4b0`): the fingerprint is the brand mark on favicon, app headers, mobile home, login and PDFs, review PASS incl. 390 / 360 px **[reviewer]**; `/version.json` = `e307f4b0` and the PNG favicons serve 200 **[docs-builder-curl]**.
- **Next session focus: ads, visuals, SEO / indexing.** Read the project docs `claude/HANDOFF_ADS_AND_VISUALS_SESSION_2026-10-19.md` (ads and visuals state) and `claude/MARKETING_ANALYSIS_REPORT_2026-10-18.md` (marketing analysis) first; they hold the ads / marketing state, which this file does not restate. LOGO-1 was shipped because Google Ads rejected the fingerprint ad logo for "Business Logo Irrelevance" (the site showed a different mark) - **owner / ads session: re-submit the Google Ads logo now that www shows the fingerprint** (#1263 PR body, live-verify step).
- **Owner, live checks owed:** look at the www tab favicon, the app headers (desktop + 390 px mobile) and one PDF header (worksheet / graded worksheet / Check & Improve graded) - the PDF header was not live-checked by anyone.
- **Owner ruling owed:** `[FU-OGSVG-FAKE-REVIEWS]` - `public/og-image.svg:68` still shows "★ 4.8 from 2,340+ reviews", which looks fabricated (CLAUDE.md section 5); remove it (or delete the file). `[FU-LOGO-MOBILE-NOMARK]` - mobile `/pricing`, `/ncert-*`, `/practice-hub`, `/check-improve`, `/exam-trends`, `/notes/*` headers show no brand mark at all; adding one is a header layout change.
- **Next (bank content, small lanes, can fold together):** `[FU-HIDE8-REFILE-3]` (re-template the LTG rows, then re-file and re-serve the 3 WRONG-CHAPTER rows), `[FU-HIDE8-LTG-SIX-DOTS]`, `[FU-HIDE8-MAG002-OR-B]`, the HERED-008 half of `[FU-REFILE-PYQ2026-NITS]`.
- **Later:** `[FU-LOGO-SHARECARD]`, `[FU-LOGO-LOGIN-GLOW]`, `[FU-CROP-REGISTRY-NO-BBOX]`, `[FU-REFILE-PYQ2026-MISFILED-WITHHELD]`.
- **Still owed (carried forward, unchanged):** PERF-4 re-scope; Google Ads top-up (owner); owner decisions on the callout swap and the image route; GSC indexing requests for the 5 exemplar pages.
- **Follow-ups:** the 2026-10-19 (HIDE8-FIG8-1 #1261 / #1262, LOGO-1 #1263) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-19 - AFTER #1259 REFILE-PYQ2026-1 (written by the docs builder of the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The "Next (bank content)" and the "Fold into REFILE-PYQ2026-1" items of the #1257 block are done: #1259 shipped the census and the re-file, and retired `withholdMetal007.test.ts` with review S1-S4 answered in the new guard.)* Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 19 Oct); facts marked **[reviewer]** come from the independent review as relayed in that message.

- **Done:** REFILE-PYQ2026-1 (`#1259`, `d033ee0b`). All 190 rows of the 26 `*.pyq2026.ts` files censused against the official CBSE 2026 papers (R 8 / F 36 / W 40 / K 106); `PYQ-S-2026-METAL-007` served again under Control & Coordination. Review PASS, no MUST-FIX **[reviewer]**; live on www at `d033ee0b` with METAL-007 and CHEMRXN-016 under their new chapters **[cofounder-verified]**.
- **Cofounder, right after this docs PR merges:** switch the repo to PRIVATE (it is PUBLIC at writing; owner rule of 18 Oct). Private means an Actions budget of $0, so CI blocks once included minutes run out.
- **Next (bank content, small lane):** `[FU-REFILE-PYQ2026-BLOCKED-R]` - re-number / move the derived LT-generated rows first (`LTG-S-CHEMRXN-254`, `-264`, `-311`, `LTG-S-ELEC-299`; see the FU for the exact mapping), then re-file `PYQ-S-2026-CHEMRXN-001`, `-004` (-> life-processes) and `ELEC-010` (-> magnetic-effects-of-electric-current) and drop their `CROSS_CHAPTER_ALLOW` entries (the staleness check forces that step). Owner ruling 19 Oct 05:17 IST.
- **Next (bank content, can fold into the same lane):** `[FU-REFILE-PYQ2026-K-OR-STEP-LABELS]` (5 K rows), `[FU-REFILE-PYQ2026-NITS]` (CHEMRXN-021, HERED-008).
- **Later (restore lane):** `[FU-REFILE-PYQ2026-MISFILED-WITHHELD]` - misfiled rows that remain withheld (for example METAL-009, -010, -011, LIFEP-014).
- **Still owed (carried forward, unchanged):** PERF-4 re-scope (the PERF-3 block's PERF-4 item); Google Ads top-up (owner); owner decisions on the callout swap and the image route; GSC indexing requests for the 5 exemplar pages. The last three are carried from the cofounder session (the coordinator's message, 19 Oct) and were not recorded in an earlier handoff block.
- **Follow-ups:** the 2026-10-19 (REFILE-PYQ2026-1 #1259) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-19 - AFTER #1257 WITHHOLD-METAL-007 (written by the WITHHOLD-METAL-007 builder under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them.)* Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 19 Oct); facts marked **[reviewer]** come from the independent review `C:\Users\Chetan\OneDrive\Desktop\diff\review-pr1257-2026-10-19.md`.

- **Done:** the student-reported Biology question in a Chemistry test (`PYQ-S-2026-METAL-007`) is withheld on every surface, live on www at `56850447` **[cofounder-verified]**. The cofounder's section 5 live-verify is complete.
- **Next (bank content):** REFILE-PYQ2026-1, spec `C:\Users\Chetan\OneDrive\Desktop\diff\specs\LazyTopper_REFILE-PYQ2026-1_v1.0_2026-10-19.md`, on the owner ruling of 18 Oct 23:53 IST ("fix them"). It produces the verified census of every `*.pyq2026.ts` row (R re-file / F fix text from the official paper / W withhold / K keep), re-files `PYQ-S-2026-METAL-007` under Control & Coordination with both internal-choice answers, and removes it from the withhold list in the same PR (`[FU-PYQ2026-MISFILED-GARBLED]`). Builder worktree `C:\Projects\lt-refile-2026`, branch `fix/refile-pyq2026-1`; fresh independent reviewer samples >= 10 changed rows against the official PDFs; the cofounder merges.
- **Fold into REFILE-PYQ2026-1 (or a small test lane):** `[FU-WITHHOLD-METAL-007-BOARDTRY-VACUOUS]`, `[FU-WITHHOLD-METAL-007-PRACTICE-SAMPLE-WEAK]`, `[FU-WITHHOLD-METAL-007-HPQ-NOT-A-BANK-CONSUMER]`, `[FU-BANKSTEPS-VERDICT-MISFILED]` (the ledger verdict ruling).
- **Spec writers:** `[FU-WITHHOLD-SPEC-FORCED-FILES]` - a withhold spec lists the order-parity fixture and the clock manifest as forced files up front.
- **Owner (unchanged, now also seen by the #1257 reviewer [reviewer]):** the shared checkout `C:\Projects\Lazytopper-Production` (local `base/approved-thru-437` at `374593be`, about 979 status entries) - `[FU-OWNER-CHECKOUT-898-MISSING]`.
- **Follow-ups:** the 2026-10-19 (WITHHOLD-METAL-007 #1257) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-18 - AFTER #1255 PERF-3 (written by the PERF-3 builder under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them.)* Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 18 Oct); facts marked **[builder-reported]** come from the PERF-3 builder's own runs (report `C:\Users\Chetan\OneDrive\Desktop\diff\report-perf3-2026-10-18.md`, PR #1255 body); facts marked **[git/gh]** were re-read with `git` / `gh` while writing this entry.

- **Owner live-verify on a test account (owed for #1255):** (1) a brand-new sign-up - the trial write lands and Premium/trial shows; (2) grade one answer on a single-question surface (Check & Improve) and one on a structured surface (Chapter Test, Full Mock, Worksheet or Quick Practice) and confirm both appear on Me / Mistake Intelligence after a reload; (3) go offline, grade or record something, come back online and confirm the outbox flushes; (4) block the Firestore chunk once (DevTools request blocking) and confirm the retry recovers after unblocking.
- **Owner decision:** the checkout `C:\Projects\Lazytopper-Production` has 898 tracked files missing on disk (`[FU-OWNER-CHECKOUT-898-MISSING]`). Owner says they are leftover build files; ruling pending on restore (`git restore .`, after saving the 81 untracked docs) or retire (stop using that checkout).
- **Next (perf):** PERF-4 (branch `perf/perf-4`) owns `/check-improve` and `/pricing`, the <= 150 KB stretch (`[FU-PERF3-LAZY-AUTH]`) and the third-party tag cost (`[FU-PERF-THIRD-PARTY-TAGS]`, an owner analytics / marketing decision).
- **Next (small, test/tooling):** `[FU-VERIFY-BUILD-WRONG-ENTRY]`; `[FU-PERF3-AUTH-IDLE-PREFETCH]`; `[FU-PERF3-REAL-LOADER-FNF-TEST]`; `[FU-PERF3-FIRESTOREDB-MOCK-MIGRATION]`.
- **Follow-ups:** the 2026-10-18 (PERF-3 #1255) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-18 - AFTER #1236 to #1242 (written by the docs builder of cofounder session 01PbRBtk under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. From the `#1211`-`#1235` block: "the bank text-clean follow-ups as one lane" shipped as BANK-TEXT-CLEAN-1 `#1250`; `[FU-AUTHENTIC-TIER-PREDICTED-ROWS]` has an owner ruling (the 26 authentic-tier questions stay Practice-Hub-only, see DECISION_LOG 2026-10-18); `[FU-ACT2-MATHS-BOARD-POOL]` is answered by `#1236` / `#1248` / `#1237` (rows step-marked, not rules loosened).)*

- **Owner (end of session):** switch the repo back to PRIVATE (owner rule, 18 Oct). Private means an Actions budget of $0, so CI blocks once included minutes run out.
- **Owner decision:** `#1252` SOLUTIONS-3 PR-B is HELD FOR OWNER - accept or reject the Wayback capture as the curriculum source; rule on releasing the 5 Statistics cumulative-frequency rows; note about 10 stale refs on unpublished rows (`[FU-SOLUTIONS3-PRB-HOLD]`).
- **Before switching parent pay ON (`#1240`):** check the anonymous IP rate-limit key in production; write a refund runbook for double-paid links; set `PARENT_PAY_ENABLED` and `VITE_PARENT_PAY_ENABLED` together; one owner test payment in Razorpay test mode (`[FU-PARENT-PAY-ENABLE]`).
- **Before switching the trial email ON (`#1242`):** Resend account + verified domain; privacy policy names the provider; one dry run; one real send (`[FU-TRIAL-EMAIL-ENABLE]`).
- **Feedback-call reward:** grant the 7 days with the admin "Extend Premium (free)" button (`#1249`), never with `/api/admin/grant-pass`.
- **CI:** `[FU-ISTMIDNIGHT]` (a builder is investigating); the CI nits in `[FU-CI-COST-NITS]`.
- **Live-verify (cofounder / owner):** `#1238` card at 360 px; `#1241` share on a phone; `#1242` banner on a day-5 trial account; `#1244` / `#1251` two solutions pages; `#1249` one extension on a test account.
- **Scheduled 24 Oct:** ACTIVATION-2 measurement and the Ads budget test (`[FU-ACT2-MEASURE-24OCT]`).
- **Next (bank):** `[FU-PYQ-HALF-MARK-SPLIT]`, `[FU-OE-COMPOSTING-WORDING]`, `[FU-PYQ-M-2024-TRIG-001-DEGREE]`.
- **Follow-ups:** the 2026-10-18 (#1236 to #1242) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-17 - AFTER #1211 to #1235 (written by the docs sub-agent of cofounder session 01Sqfd9w under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The "Next (product)" of the `#1198`-`#1209` block is done: FOLLOWUPS-4 `#1211` shipped the four copy / UX items.)*

- **Owner checks:** ACTIVATION-2 item C on a brand-new Google account from `/login` (lands on `/check-improve`; `[FU-ACT2-NEW-ACCOUNT-LIVE]`); acknowledge LTG-S-LIGHT-278 in `OWNER_WITHHELD_GENERATED` (`[FU-LTG-LIGHT-278-OWNER-ACK]`); the `#1200` new-account check still stands.
- **Live-verify (cofounder / owner):** signed-in steps listed in `#1211`-`#1231`; first `#1224` A-E at 390 px and 1366 px, `#1216` share on Android, `#1218` download -> picker -> upload, `#1221` / `#1226` notes at 390 px. (`#1234` / `#1235` signed-out pages checked by the coordinator.)
- **Next (bank):** the bank text-clean follow-ups as one lane, including `[FU-TRI-AA-NITS]`, `[FU-REWRITE-4-NITS]` and `[FU-OE-NCERT-NITS]`; owner call on `[FU-OE-BOARD-SET]`.
- **Next (product):** `[FU-AUTHENTIC-TIER-PREDICTED-ROWS]` check first (honesty); then the ACTIVATION-2 questions.
- **North star (owner, 16 Oct):** day-1 graded-answer rate (target 40%). 17 Oct reading: about 1 in 50 recent sign-ups checked an answer; ACTIVATION-2 is the response.
- **Follow-ups:** the 2026-10-17 (#1211 to #1235) section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-17 - AFTER #1198 to #1209 (written by the cofounder session under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The Session 2 "Next" of the `#1196` block is done: ADS-CLEAN-1 and TUTOR-FIX-2 shipped, then TUTOR-FIX-3/4.)*

- **Owner check (new account):** `#1200` on a brand-new account - segmented toggle, the written Science question, the type-first answer box.
- **Next (product):** small copy / UX fixes as one PR - `[FU-QP-UPLOAD-LATER-PRETAP-COPY]`, `[FU-QP-LATER-PANEL-SHOW-STEPS]`, `[FU-HOME-MI-NOTE-NO-LOSS]`, `[FU-QP-REOPEN-TAP-NOTE]`; then `[FU-WEAK-AREA-URL-IDS]`; grader nits only with an owner ruling and the eval.
- **North star (owner, 16 Oct):** day-1 graded-answer rate (target 40%). The leak is after sign-up, not reach; hold ad-spend growth until activation improves.
- **Follow-ups:** the 2026-10-17 section of `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

## 2026-10-16 - AFTER FOLLOWUPS-1 (`#1196`) (written by the docs sub-agent under CLAUDE.md section 10)

*(The owner items of every block below stand unchanged, except where this block narrows them. The "Owner question" in the `#1192-#1194` block is answered: the kicker is now "Your first 2 minutes".)*

- **Owner check (phone, 390 px):** the focused first-run overlay on a FRESH zero-graded account (still owed from `#1194`).
- **Owner check (admin):** the admin feed labels on his admin account.
- **Owner check (first real payment):** `purchase` appears in GA4 and Meta with the Razorpay payment id as `transaction_id`.
- **Not live-verified (waiting on real data):** Chapter Test / Full Mock "Ask the tutor" buttons and their Back (need an AI-graded paper); the paid-pass expired lock copy (needs a real paid pass).
- **Next:** **Session 2 runs Part 4 (ADS-CLEAN-1) then Part 3 (TUTOR-FIX-2) of DISPATCH-PACK_FIRST-WIN.** Tutor honesty plus a richer brief remains the top tutor gap.
- **Follow-ups open:** `[FU-WORKSHEET-TUTOR-RETURN]`, `[FU-START-HERE-WRITTEN]`. Closed in `#1196`: `[FU-LT-SH-CLASS-CLASH]`, `[FU-LOCK-COPY-PAID-EXPIRED]`, `[FU-PURCHASE-TXN-ID-RAZORPAY]`, `[FU-QP-REOPEN-PICK]`; `[FU-SCORECARD-TUTOR-REST]` narrowed and renamed.

## ★ 2026-10-16 — AFTER TRACK-2 (`#1192`), START-HERE-1 (`#1193`) AND QP-SCORECARD-2 (`#1194`) (written by the Session-1 docs sub-agent under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner check (TRACK-2, after merge):** GA4 Realtime shows `begin_checkout` on a pay tap; `/admin` produces no GA4 hit; the first real external payment shows `purchase` with a value in GA4 and Meta. Switch on GA4's internal-traffic filter only with the owner's OK.
- **Owner check (phone, 390 px):** with a FRESH zero-graded account, the focused first-run overlay fills the screen on Home / Practice Hub and the Start-here card works (Start → Science → Electricity → Quick 5 → answer); the QP scorecard shows the traps (pick, right option, bank steps) and the full what-next menu; "Ask the tutor why I lost this mark" opens the tutor and its back returns to the saved scorecard; "Your past sessions" reopens read-only. The verifier already passed all of this at 1280 px on production (16 Oct); only the phone width is owed.
- **Next:** **Session 2: run Part 4 (ADS-CLEAN-1) then Part 3 (TUTOR-FIX-2) of DISPATCH-PACK_FIRST-WIN** (Part 4: growth, ad `utm_content` values `cbq_short` / `sci_*`; Part 3: tutor honesty on the server prompt, `tutor.cjs`, `tutorContextBrief.ts`, read-model fixes; Part 3 must merge the same day as Part 2). `[FU-RETURN-TICKET-CONTRACT]` is unblocked now that START-HERE-1 merged.
- **Owner question (not applied):** change the Start-here kicker to "Your first 2 minutes"?
- **Follow-ups opened:** `[FU-PURCHASE-TXN-ID-RAZORPAY]`, `[FU-SCORECARD-TUTOR-REST]`, `[FU-START-HERE-WRITTEN]`, `[FU-LOCK-COPY-PAID-EXPIRED]`, `[FU-QP-REOPEN-PICK]`, `[FU-LT-SH-CLASS-CLASH]`. Closed: `[FU-HOME-STARTHERE-PIN]`.

## ★ 2026-10-15 — AFTER PRICING-LIGHT-1 (`#1190`) (written by the controller under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner check (PRICING-LIGHT-1 §4, on www once the build is Ready):** /pricing is light, Basic left and Premium right, both Pay buttons clearly visible and opening the Razorpay popup; the compare table scrolls sideways inside its own box on a phone; Ctrl+U on /pricing has no "Not yet. Payment checkout" and no "Manual activation during beta"; Railway → Variables: none of `FAIR_USE_TRIAL_*` is set (if any is, tell the cofounder: the page's trial numbers would differ from what is enforced).
- **Follow-ups opened:** `[FU-LOCK-LIST-LIMITED-PRACTICE]`, `[FU-VERCEL-IGNORE-OVERRIDE]`, `[AUTORENEW-1]`; `[PASS-STATUS-1]` was already open (OPEN_QUESTIONS).

## ★ 2026-10-14 — AFTER SOLUTIONS-1 (`#1186`) AND LEGAL-ENTITY-1 (`#1187`) (written by G under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner check (LEGAL-ENTITY-1 §4):** www.lazytopper.com/legal/terms, /legal/privacy and /legal/refund each show "LazyTopper is operated by P&CGOLDDUST_TECH PRIVATE LIMITED."; the Terms open with the new paragraph and say "Last updated: October 2026"; the landing and pricing footers read "© 2026 P&CGOLDDUST_TECH PRIVATE LIMITED"; Ctrl+U on /legal/terms shows the name in the HTML.
- **Owner check (SOLUTIONS-1):** open /ncert-solutions/triangles and /ncert-exemplar/triangles on a phone; reveal a hint, answer an MCQ, type an answer; the solution opens after the attempt.
- **Razorpay:** if the review asks for a Contact Us page or a delivery policy, tell the cofounder (a spec amendment follows); nothing is built before that. Go-live steps: `claude/RAZORPAY_GO_LIVE_HANDOFF_2026-10-14.md`.
- **G next:** GSC + Bing indexing for the two solutions URLs; the 14 remaining notes pages in GSC (15 Oct); the parents YouTube campaign's two video ads (owner decides ₹300 vs Google's ₹416/day minimum).

## ★ 2026-10-14 — AFTER NCERT-BOOKS-1 / 1b / NCERT-ENTRY-1 (`#1171` `#1182` `#1184`) (written by G under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner check (phone):** open `/ncert-class-10` on an Android phone, tap "Read the chapter" on any chapter: the pages draw inside LazyTopper (no new tab, no download prompt). Then tap "NCERT" on an Exam Trends chapter card, and "Read NCERT Chapter N on LazyTopper" on a notes page: both open the reader and the back link returns to where you were.
- **G next, in order (cofounder, 14 Oct 20:54 IST):** the NCERT wave's final audit request to the owner → SOLUTIONS-1 PR (tier 2: AUDIT-REQUEST for `App.tsx` and the additive `server/routes/studentActivity.cjs` allowlist) → its docs PR → LEGAL-ENTITY-1.
- **GSC:** request indexing for the remaining 14 notes pages (about 10 a day; G scheduled 15 Oct 19:00 IST). Re-measure `/ncert-class-10`, `/exam-trends` and the notes pages at +7 / +14 / +28 days (21 Oct, 28 Oct, 11 Nov).
- **Open follow-ups to schedule (see OPEN_QUESTIONS):** the five D258 nits, `[FU-TRI-SOLUTIONS-HOLD-5]`, `[FU-TRI-OUT-OF-SYLLABUS-SERVED]`, `[FU-OUR-ENVIRONMENT-NO-NCERT-FILE]`.

## ★ 2026-10-14 — AFTER UPLOAD-SHRINK-1 (`#1126`) AND PYTHAGORAS-HUB-1/-2 (`#1174` `#1178`) (written by C1b under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner live-verify of `#1126` (needs a real scanned PDF over 7 MB, e.g. 8–10 MB, 3–5 scanned pages, no text layer), on Check & Improve (single) and Worksheet:** (1) it shows "Optimising your PDF for upload… page n of N" (with Skip) and is then GRADED (before this change: "too large"); (2) control, a scanned PDF under 7 MB: no "Optimising", no request for `shrinkPdf-*.js` / `pdf-*.js` / `pdf.worker.min-*.mjs`; (3) control, a typed (text-layer) PDF over 7 MB: the existing "PDF is too large. Max size is 7 MB." message. The lane is PARTIAL on §4a until this runs.
- **Owner re-check of `#1175` (Check & Improve with the owner's paper CI-M-POLY-03; and a Worksheet or Chapter Test graded sheet):** Q4 reads conceptual 2.5 with NO "Marks lost, reason not recorded"; steps 3 and 4 show an arrow and "follows from step 2"; the downloaded graded PDF draws the arrow as an arrow, not "Ⅰ,". The lane is PARTIAL on §4a until it runs.
- **Owner glance, Triangles topic hub (after `#1178`):** no Pythagoras / area-ratio / angle-bisector item; BPT, similarity and the worked example "Finding a missing side with a² + b² = c²" still render.
- **WORKSHEET-FIX-2 `#1179` (draft, slot 17):** update-branch at its slot, the Opus delta re-check was not done after the verifier fixes (`940fdcd7`), AUDIT-REQUEST, then the owner live-verify in its PR body (a board-mix worksheet PDF and its answer key at 390 px and 1366 px).
- **Open follow-ups to schedule (see OPEN_QUESTIONS):** `[FU-TRIANGLES-ORPHANS]` (the `Area Ratio` question family + `gArea` tutor id, `trianglesGrindMindmap` AREAS_SIMILAR, three `public/visuals/maths/triangles/*.html`), HPQ `trig-comp-02` (owner ruling on whether stating the Pythagorean theorem as a Reason in a trig context is tool use), stale policy strings (`scopePolicy.ts:69`, `trianglesTutorPath.ts:216`), `[FU-SERVER-IMAGE-3MB-CAP]`, `[FU-NO-REAL-HANDWRITING-EVAL]`, `[FU-GRADER-SELF-CONSISTENCY]`, `[FU-SYN08-HARD-SHEET]`, `[FU-MULTIPAGE-REAL-ANSWER]`.

## ★ 2026-10-14 — AFTER BANK-STEPS-1 REPAIR / GARBLE-1 PAUSE + REWRITE / MATH-RENDER (`#1142`–`#1146` `#1149` `#1150` `#1152` `#1153` `#1155` `#1156` `#1162` `#1164`) (written by A2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Slot order (D242, 09:16Z; serial for bank / `sitemap.xml` / `lastmod.json` / prerender files):** C2 `#1172` → C1b PYTHAGORAS-HUB-1 → B2 GRADER-CONSEQUENTIAL-1 (when approved) → A2 single-step (new PR from `fix/maths-single-step-1`) → A2 repair-1 (new PR from `fix/maths-repair-1`, with the TG3-044 fix) → A2 REWRITE-3 → B2 PR-6 → C2 3b Maths → G follow-up → A2 REWRITE-4 → C2 3b Physics / Biology / Chemistry → D3 TEXT-CLEAN-1 → C1b WORKSHEET-FIX-2. Re-read the board before acting; the order moves.
- **D232 standing rule:** a bank / shared-artifact PR opens ONLY when its slot comes. Until then push the branch and post the AUDIT-REQUEST with the branch SHA. An approval carries to a new PR when the lane files are byte-identical to the approved SHA.
- **A2's queue (D237, D239, D241, D244):** the two approved D2 branches (D237: `f58c8a2e`, approved at `84f16ccf`; `55fa4b80`, approved at `ef431e5e` + TG3-044), REWRITE-3 (`6533ce78`, D233 Pythagoras fix done, D235), REWRITE-4 (`df61dcfb`, approved D241: TRIG-014, 2024-QE-001, 2024-QE-005a from the official ZIP), this docs PR, then **SCI-BACKLOG-1** (D244). D244: if A2's context is at or below ~35%, do the docs PR and the queued merges, then post HANDOVER; the owner starts a fresh controller **F** for SCI-BACKLOG-1.
- **SCI-BACKLOG-1 (D244), in this order:** (1) the 19 WRONG-CONTENT paused rows: correct, don't discard; fix stem, key or steps from the source with a provenance comment; a row stays paused only if no source fixes it, and it is named; (2) 7 SINGLE-STEP paused + 4 MISPAIRED paused; (3) the 9 SINGLE-STEP rows still served after PR-6 and the 24 TEXT-FAULT served rows, plus D238's stem-garble rows CHEM-034, ENV-034, ENV-035; (4) the status of `GDR-L-CBJ-011` and `[FU-ETHYLENE-SYLLABUS]` (CC-M09). Source order: official CBSE papers (cbse.gov.in ZIPs) → NCERT 2026-27 body text → CBSE SQP / marking schemes; check against BOTH `syllabusGuard.ts` and `syllabus2026-27.ts`. ≤ 60 rows per PR; an Opus blind-solve or check on every row with the D228 `answer`/`finalAnswer` check. **Check B2's PR-6 branch `f2878ac2` first** so the same rows are not touched.
- **Every REWRITE / REPAIR PR** follows the repair rules recorded in OPEN_QUESTIONS (BANK-STEPS-1 / GARBLE-1 repair rules, D209 provenance standard, D228 de-flatten rule, Pythagoras ruling). Regenerate with `gen:bank-chapters` and `LT_WRITE_ORDER_PARITY=1 … predictionCore.orderParity.test.ts`; never hand-merge the generated files.
- **REWRITE-2 / -3 re-check (D239):** compare their stems against the official PDFs as a report-only check; any mismatch goes into REWRITE-4. A2-STATE §5 item 4 also offers the same check for REWRITE-1 (Vedantu-sourced).
- **D3 (fresh, the owner starts it; D237):** the TEXT-CLEAN branch and the 83 unknown-owner Maths rows. Text-clean content per D228 §4, D231, D235 and `D2-STATE.md` Item 3: the 4 FIND-2 rows (PYQ-M-CIRC-014, PYQ-M-2024-CIRC-012, PYQ-M-2025-PROB-008, PYQ-M-QE-005), the ME2-039 / ME2-052 trims, the 5 `finalAnswer`-working rows, the 4 converse rows and 3 A/R stems (D235). D242 adds `[FU-WORKSHEET-STEM-GARBLE-AND-TRUNCATION]` to D3 as a per-row scan after TEXT-CLEAN-1.
- **Owner / human draws owed (no controller can sign in):** `#1153` (METAL-040/041 absent from a metals Chapter Test / Worksheet draw); `#1156` (TRIG-018/-020 on a trigonometry Chapter Test or Worksheet + Quick Practice); `#1164` (QE-002/-004b/-006a on a quadratic-equations structured surface + one more); `#1142`–`#1145` repaired rows on one structured surface; `#1150` the three NEEDS-OWNER checks in its LIVE post (`θ` in `2026-TRIG-P1-B-016`, a `1/R_p` subscript, no `sqrt(` text). D236 §3 records the owner eye-checks for `#1152`, `#1162`, `#1164` as PASSED; whether that covered the `#1164` draw is not stated.
- **MATH-RENDER, what remains:** `[FU-MATHTEXT-LOWERCASE-BASE-SUBSCRIPT]` (open, D225); HPQ `commonMistakes` / `examTip` and `[FU-MATHTEXT-OBJECT]` are C2's `#1172` (approved D239, not merged at `cdfb6fea`). The grader prompt has no maths-output rule on either path, and D189 ruled out a prompt change.

## ★ 2026-10-14 — AFTER FU-SAVE-SYNC-QUOTA (`#1168`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **`[FU-SAVE-SYNC-QUOTA]` and `[FU-SAVESTATUS-INLINE-STYLE]` are CLOSED.** Anyone touching saving next: `[FU-SAVE-SYNC-FIRESTORE-PERSISTENCE]` (a persistent Firestore cache would make an offline write survive a reload by itself; `firebaseClient.ts`, PERF-3b territory) is the remaining saving follow-up; `[FU-SAVE-SYNC-REMOUNT]` stands.
- **If you change what the outbox stores,** keep the `gradedAt` stamp through EVERY re-write of an entry (the drain re-upserts it) and never degrade the NEW entry to an ids-only stand-in.
- **`[FU-CI-ISTMIDNIGHT-FLAKE]`:** `progressReadModel.istMidnight.test.ts` ("G3 consistency pin", 23 s) failed once in vitest shard 1/4 and passed on rerun; whoever owns it should look at its timing under shard load.

## ★ 2026-10-14 — AFTER NOTES-FORMULA-3a (`#1160` `#1161`) AND PERF-3a-OUTLIER (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **NOTES-FORMULA-3b (E, owner GO 10:33 IST):** content PRs per subject (Maths, Physics, Biology, Chemistry) on the 3a schema, each with an Opus verifier and the cofounder's APPROVE. Standing rule: only heading / body / gloss / tip and the safe-use tag render; `source` and mapping are internal and never reach the student DOM. Append every shipped id to `noteAnchorIds.pinned.json`. KaTeX cannot wrap inside `\text{}` (keep runs ≤ 30 chars, see `noteFormulaChem.guard.test.ts`).
- **PERF-3a:** parked (D217). If the intermittent 4–5 s `index-*.js` task is ever caught on a trace, report the owning function; do not fix it in a notes lane (auth / persistence territory).
- **Still owed (owner, later):** the SAVE-SYNC-1 round-trip; a phone glance at the Formulae cards and, once 3b content lands, the "Formulae & Tricks" tab and a hash link.
- **Priority next for whoever touches saving:** `[FU-SAVE-SYNC-QUOTA]` (D206).

## ★ 2026-10-14 — AFTER NOTES-FORMULA-1/2 + SAVE-SYNC-1 (`#1148` `#1151` `#1154`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner (later):** (1) **SAVE-SYNC-1 round-trip, two surfaces minimum (§4a):** DevTools Offline → grade a short Chapter Test → wait 12 s → "Saved on this device. We'll add it to your account automatically next time you're online." → go Online → "Saved to your account ✓" → the result is in history on a second device; then offline grade, CLOSE the tab, reopen online → the result reaches the account; then one normal Check & Improve save ("Saving…" then "Saved ✓"). (2) A phone glance at `/notes/life-processes` and `/notes/acids-bases-and-salts`: the Formulae card in both tabs, chemistry with subscripts and state symbols, nothing cut off at 360–390 px.
- **Next saving work (D206, priority):** `[FU-SAVE-SYNC-QUOTA]`: cap the outbox (count/size) and show the device-only line when the outbox write itself fails (today: a `console.warn`, and a closed tab loses that result).
- **PERF-3a (D193, approved in outline):** step 0 baseline with Lighthouse 12.2.1 mobile (simulated throttling), 3 notes pages × 5 runs, median, target notes TBT < 600 ms; step 1 re-derive the React #418 mismatch; step 2 interactivity audit of `Note.tsx` panels; step 3 option A first (inactive panels mounted after first paint, `Note.tsx` only), B/C only if A misses. Hard gates: prerendered HTML byte-identical, CLS ≤ today's on the 3 pages at 390 and 1366, print shows all panels, every tab and deep link works, `sessionRecords.ts` zero diff. Not started.
- **NOTES-FORMULA-3 (D200/D201/D204/D208):** the cards are an SEO surface: a completeness scout per chapter, per-formula tips, a "Shortcuts & Tricks" and "Memory Tricks" card, the tab becomes "Formulae & Tricks"; Indianised memory tricks first (D205). It starts from the fixed cards. The plain-chemistry fields outside the strips (examples `equation`s such as `CH4 + 2O2 -> CO2 + 2H2O + heat and light`, mindmap, third tab): acids 57, metals 51, chem-rx 46, carbon 35, heredity 35, env 5, life 2.
- **Do not make a new KaTeX formula wide:** KaTeX cannot wrap inside `\text{}`; a long all-words equation overflows a 258 px card. Keep `\text{}` runs ≤ 30 chars or write the item as plain text with `&rarr;` (the guard enforces it on Science cards).

## ★ 2026-10-14 — AFTER PERF-1 PR-3 / PERF-2 (`#1139` `#1140` `#1141`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **Owner:** glance at the home wordmark (`Desktop\diff\perf2a-shots\`, D175; if the old look is preferred the revert is one CSS rule); one real desktop QR draw (the phone-upload handoff) now that `qrcode` is lazy.
- **PERF-3 (waits for the owner's ruling, QUESTION 6155055299 / 6155074123).** Firestore lazy is the only step that reaches ≤150 KB gz for `/` and `/check-your-answer` (Firestore + `re2js` + webchannel ≈ 166 KB gz). 8 modules import `firebase/firestore` directly (`studentProgressStore`, `studentCloudStore`, `subscriptionService`, `mistakeLogService`, `tutorSessionStore`, `practiceInsights`, `sessionRecords`, `firebaseClient`). Plan: a `firestoreSdk.ts` that `await import`s the SDK and owns the client; the 7 services take `doc/getDoc/setDoc/…/db` from it at call time. **`sessionRecords.ts` is held at ZERO DIFF by `check_improve_overlay_additive_acceptance.mjs`** (an owner decision to amend). Needs a guard that `firebase/firestore` is absent from the entry chunk, live-verify on two grading surfaces (one structured) + sign-in + persistence, an Opus verifier and the cofounder's APPROVE. The signed-in header must not get worse (today a signed-in visitor sees "Log in" on non-landing public pages until `onAuthStateChanged`).
- **`[FU-NOTES-TBT-MOUNT]`:** `hydrateRoot` FAILS as the prerender is built (React error #418 on every prerendered route): the prerender is a Playwright DOM capture of a client render, not React server output. Cheaper candidates, unmeasured: `content-visibility:auto` on the prerendered fragment only, mount only the active tab's panels (needs a ruling), chunked/`startTransition` mount.
- **Next small C2 PR:** fix the size comment `[FU-QR-COMMENT-SIZE]` and harden the QR guard `[FU-QR-GUARD-HARDEN]` (see OPEN_QUESTIONS); product files `referralService.ts` and `referralService.qrLazy.test.ts` only.

## ★ 2026-10-14 — AFTER BANK-STEPS-1 / GARBLE-1 (`#1116` `#1123` `#1125` `#1130` `#1131` `#1136`) (written by A under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **MERGE ORDER (D171), serial, each rebases and regenerates:** B `#1133` → A FIND-2 pause `#1135` → D PR-1 → B PR-3 → D PR-2. Post `MERGE-SLOT <lane> <PR>` before merging. A PR out of the slot TEMP-CLOSEs (lane-overlap counts drafts). A closed PR whose head was force-pushed cannot be reopened: take trunk by merge-in, never force-push.
- **`#1135` (A):** reopen at its slot; merge trunk in; add the 4 entangled ids (AP-004, STAT-008, 2025-STAT-006, 2025-TRIG-005) under the two-file grant of D171 (`data/cbq/officialCbqTags.maths.ts`: remove STAT-006 and 2025-TRIG-005; `data/figures/mathsFigureVisuals.ts`: remove the STAT-008 and STAT-006 bindings), each removed line ledgered `restore-on-repair: <file> <line>`; pin the counts (CBQ tags −2, figure bindings −2) with a dated comment; mutation: re-serve STAT-006 → RED.
- **Any REPAIR PR** must: keep the stem; write steps per CLAUDE.md §13 (step counts by section, [mark] tags, units, exact CBSE terms; chemistry balanced equation and state symbols as separate steps); make answer/finalAnswer agree with the last step; delete the id from `WITHHELD_QUESTION_IDS` AND, for a GARBLE-1 id, from `bankFix/garble1Withholds.ts` once that file is on trunk; move the ledger `paused → repaired`; restore any reviewed label or drop its `PAUSED_LABELS` entry and raise the coverage pin. Opus verifier, then the cofounder's 10% byte-review + APPROVE.
- **Whoever repairs `PYQ-M-RN-003` or `PYQ-M-CG-003`:** both are reviewed exceptions in `bankGarble.guard.test.ts` (flattened worked STEP). CG-003's STEM also lost a minus (not a right triangle as printed): `#1135` withholds it and drops the exception.
- **D (Maths):** the 20 Maths NO-ANSWER rows (answer = the row's own final step), re-pairs with a known `likelyTrueOwnerId`, Maths chapters (≤60 rows a PR), the 3 Maths SINGLE-STEP rows, the Maths GARBLE-1 rewrites. **B (Science):** the same for Science, including the 52 SINGLE-STEP rows; `sci-chem-acids-2m-2022-01` stays paused (no answer); `2026-STAT-SA-03` is unsolvable as printed (state `dropped` until the source data is found).
- **FIND-2 text-clean list (not paused, still readable):** the 22 rows with a stray marks digit / page number / legitimate OR (report: `Desktop\diff\report-garble1-find2-2026-10-14.md`).
- **FIND-2 judged all 1,067 served PDF-extracted rows but only a 5% sample (203) of the 4,055 LLM-generated rows** (0 true hits). Judge the rest only if a student reports a generated row.

## ★ 2026-10-13 — AFTER WS-DRAW-1 (`#1134` `4339d57c`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (signed in, phone):** (1) with some checked answers behind you, open a worksheet builder, leave "Personalise this worksheet" ON, preview a Board exam mix and check the "Enriched: N of M, target Section X" line against the section counts it shows. (2) Generate one **Board exam mix** and one **CBQ mix** (Customise → Build mode → CBQ mix): the Board mix reads like a board paper (mostly 1-mark first, a few long ones, case studies last) and about half the questions are scenarios; the CBQ mix is scenarios throughout.
- **Any lane that changes how a worksheet is drawn:** `worksheetDraw.guard.test.ts` sweeps 568 real sheets; read its `WS_DRAW_REPORT` lines (`aiOverCap`, `shortSheets`, CBQ share, `reallocSheets`). A new preset is a new entry in `PRESETS` and in the guard's `PRESETS` (the guard copies the UI's presets by hand).
- **Any lane that names the CBQ flag:** read it through `lib/cbq/cbqClassification.isCbq` (the GEN-THIN-1 guard in `ltGenerated.guard.test.ts` fails otherwise). Never read `isCompetencyBased` for CBQ purposes (P14: ≈ 66% precise).
- **Any lane that changes a bank pause or repair:** the worksheet draws only from the SERVED bank, so every pause already reaches it; do not add a second filter. A chapter whose 5-mark CBQ supply is 0 (real-numbers, coordinate-geometry, areas-related-to-circles) borrows from Section C, recorded in `plan.draw.reallocations`; adding verified 5-mark CBQs there removes the borrowing.
- **Next product lanes (C2):** PERF-1 PR-3 (`[FU-PERF1-CONTRAST-RESIDUAL]`), then PERF-2 (`hydrateRoot`, the Firebase / `re2js` split).

## ★ 2026-10-13 — AFTER PERF-1 (`#1128` `29c2c2cf`, `#1129` `f9b447b0`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** (1) open `https://www.lazytopper.com/notes/trigonometry`: the formulas look exactly as before and the page scrolls; print one note (Share → Print) and check its figures appear. (2) Open `https://www.lazytopper.com/highly-probable/10/Maths` on a phone: the "← Back" button at the top is now a readable light pill with dark text (it was white on near-white). Open a dark page such as `/pricing`: its Back button is unchanged.
- **GROWTH SESSION:** re-run Lighthouse mobile (3-run median) on `/notes/trigonometry`, `/notes/real-numbers`, `/notes/electricity`, `/cbse/class-10`, `/check-your-answer`, `/highly-probable/10/Maths`, `/practice-hub`. Expect: no `katex-*.js` on notes pages, A11y up on the five pages named in `#1129`; the notes TBT target is NOT met by PERF-1 (see PERF-2).
- **PERF-2 (next performance lane; owner-granted protected files, cofounder APPROVE before merge):** takes `[FU-NOTES-TBT-MOUNT]`. The hypothesis to test is `hydrateRoot` for prerendered routes instead of `createRoot` (it reuses the prerendered DOM and skips the 1.5 s re-layout and the commit); prove zero hydration warnings on every prerendered route and fall back to `createRoot` per route on a known mismatch. Its P6 table is on `#973`: Firebase ≈ 155 KB gz, `re2js` 43 KB gz (importer not yet found), Login 14, syllabus 14, `qrcode` 7 are not needed on a public page.
- **Any lane that adds colour to a surface PERF-1 touched:** `config/perf1Contrast.guard.test.ts` reads the tokens from their source files and fails below 4.5:1; raise the new colour, do not lower the guard. A new accent for the Practice Hub mode cards needs an `ink` tone (the chips sit on the tint).
- **Any lane that edits a note spec's formulas:** run `npx tsx scripts/genNoteMath.ts` (add `--check` to verify) and commit the changed `noteMath/<slug>.json`; the guard fails until the map matches. The same command regenerates `noteFigureSizes.generated.json` after a figure asset is added.
- **Any lane that changes `TestimonialVideo`'s thumbnail:** the `<picture>` names `…-640x360`, `…-960x540`, `…-1280x720` in `.webp` and `.jpg`; `TestimonialVideo.test.tsx` pins the exact srcset and that each WebP is lighter than its JPEG.

## ★ 2026-10-13 — AFTER PARENTS-1 (`#1121`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** (1) open `https://www.lazytopper.com/for-parents` and tap **"Send LazyTopper to my child"**: WhatsApp opens with the message and a link; the link opens `/check-improve`. (2) In a private window open that shared link and sign up a NEW test account: Admin, Students, shows Source **"Parent share"**. (3) Do one signed-out free answer check from a phone (the page promises "the first answer check is free, without an account"; the controller could only prove the server path is on, not complete a check without a browser token).
- **GROWTH SESSION:** point the `yt_parents` ads at `https://www.lazytopper.com/for-parents?utm_source=youtube&utm_medium=paid&utm_campaign=yt_parents` and request indexing for `/for-parents`. Tag every parent link with a medium (`paid` for ads); an untagged link reads "(untagged)" in the admin list.
- **Any lane that adds a footer link:** the footer pins now read Chapters, CBSE 2027, How CBSE marks answers, **For parents**, the legal links, then the four social links. Add a new internal link before the legal links and extend BOTH pin files in the same PR.
- **Any lane that changes the TestimonialVideo facade's geometry** (`components/marketing/testimonialVideo.css`): update the four duplicated rules at the end of `src/pages/forParents.css` too (`[FU-FOR-PARENTS-VIDEO-CSS-DUPLICATE]`), or `/for-parents` shifts again at desktop width.
- **If a page needs its route CSS inlined:** measure CLS first (throttled preview, both 390 and 1440 px), then add its module to `INLINE_ROUTE_CSS_MODULES` and amend the D63a pin; a page whose video sits above the fold needs the facade box reserved in its own CSS as well.

## ★ 2026-10-13 — AFTER UPLOAD-READ-1 (PR-A `00badaab`, `#1120`, `#1122`) (written by C1 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER / COFOUNDER (live-verify still owed):** upload a 6 to 7 MB ANSWER PDF on Check & Improve and on a worksheet, signed in on www. It should be accepted and graded; an 8 MB file should be refused with the size message. Your 14:23Z PASS covered the question paper only.
- **Next C1 lanes:** UPLOAD-SHRINK-1 (in progress, comment 6145819440, sha256 `DAE85C1FBC72`, D144/D145: PR-1 shrinks big scanned PDFs on the student's device, trigger 3 MB), then WS-DRAW-1 (comment 6143420082). Other lanes: C2 PARENTS-1 `#1121` then PERF-1; A: BANK-STEPS-1.
- **Draft `#1086` (TOPUP-1) must rebase onto trunk before it is ever un-drafted** (`[FU-1086-REBASE-AFTER-1122]`): `#1122` changed `fairUse.cjs`'s pre-read constant and the lane-overlap check was waived for `#1122` only.
- **Watch:** `clock (ist-midnight 1/2)` flaked once on `#1120`; a repeat on any PR is an FU, not a re-run (`[FU-CLOCK-IST-MIDNIGHT-FLAKE-1120]`).
- **Do not raise the 7 MB ceiling:** bodies over 10 MiB never reach the app. A larger file needs `[FU-UPLOAD-OVER-10MIB-EDGE]` (direct-to-storage upload or PDF re-compression).

## ★ 2026-10-13 — AFTER ORG-SAMEAS-1 (`#1112`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **GROWTH SESSION:** run the Google Rich Results Test on `https://www.lazytopper.com/` (it should detect Organization with the five `sameAs` profiles and the square logo); request indexing on `/`; recheck "lazy topper" (two words) brand searches in 2 to 4 weeks. The `sameAs` list and the footer row are the profiles in `src/config/socialProfiles.ts`; a new or renamed profile means editing that file AND the Organization node in `index.html` (the guard fails until both agree).
- **OWNER (phone):** open Home and `/pricing` and look at the bottom row: YouTube, Instagram, Facebook, "WhatsApp: ask a doubt". Tap each; they open in a new tab. (There is no separator between the legal links and these four, see `[FU-FOOTER-SOCIAL-A11Y-SEPARATOR]`.)
- **Next lane that adds a footer link:** PARENTS-1 (D130 put its `/for-parents` footer link in `PublicLegalFooter.tsx`, so it needs one fewer protected-file edit). The footer's link-list pins now end with the four social links; add the new internal link BEFORE them in the expected lists.
- **Cofounder:** the `/start` bio-link hub is not built (`[FU-SOCIAL-START-HUB]`); `/check-improve?utm_…` remains the bio link.

## ★ 2026-10-13 — AFTER SOURCE-2 (`#1109`, `#1110`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (sign-up check):** in a private window open `https://www.lazytopper.com/?utm_source=youtube&utm_medium=organic&utm_campaign=test_post` and sign up a NEW test account. Admin, Students, shows Source **"YouTube post (test_post)"**. Rows from real ads that carried `utm_medium=paid` still read "YouTube ad (…)".
- **Tag every outbound link from now on.** The column only calls something an ad when `utm_medium` is `paid` or `cpc`, and a post when it is `organic`. A YouTube / Facebook / Instagram link with NO medium reads "(untagged)". The parent WhatsApp link is `?utm_source=parent_share&utm_medium=whatsapp` (reads "Parent share"; PARENTS-1 uses it).
- **Growth session:** earlier paid links that were posted without `utm_medium` now read "YouTube (untagged)" / "Facebook (untagged)" in the admin list. The stored data is unchanged; if those links must read as ads, re-tag the links going forward (see `[FU-SOURCE-HISTORIC-UNTAGGED]`).
- **Note:** the capture strips `www.` from the referrer, so organic Google reads "From google.com", not "From www.google.com".

## ★ 2026-10-13 — AFTER VIDEO-EMBED-1 (`#1111`) (written by C1 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** open `https://www.lazytopper.com/check-your-answer`, scroll to "See it on a real answer sheet", tap play: the video plays with captions. Then `https://www.lazytopper.com/cbse/class-10`: the sample-paper links come first, "How a Class 10 student checks his answers" sits below them. Nothing should load from YouTube until you tap.
- **GROWTH SESSION:** Google Rich Results Test on both URLs (expect "Video" detected, 3 key moments/Clips); Lighthouse mobile LCP / CLS on `/check-your-answer` (the spec says no worse than before); request indexing for both URLs.
- **COFOUNDER (next lanes):** WORKSHEET-SCOUT (read-only, assigned to C1 by D126, starts after this block's PR merges). PARENTS-1 reuses `TestimonialVideo` (`heading`, `lede`, optional `headingAs` / `headingId`); give it a different `headingId`, and note `testimonial_play` is already once-per-page-load across all players on a page.
- **ANY LANE THAT TOUCHES THE ACTIVITY EVENT NAMES:** a new `NamedAnalyticsEvent` needs FOUR lines in step: the union, `ACTIVITY_EVENTS` in `activityClient.ts`, the server allowlist `server/routes/studentActivity.cjs`, and a label in `activityDetailModel.ts`. `activityClient.test.ts` and `StudentDetailPanel.activity.test.tsx` go RED otherwise. Put all four in the spec's §1.
- **ANY LANE THAT ADDS A `<details>` TO `/cbse/class-10`:** `Cbse2027Page.guard.test.tsx` counts the six trap cards; the testimonial's transcript is excluded by class, so a new `<details>` needs its own exclusion or a deliberate count change.
- **Cofounder / owner:** decide on `[FU-TESTIMONIAL-NAME-DESC-UNCONFIRMED]` (confirm the JSON-LD `name` / `description` against growth doc §4 — the doc was never in the repo).
- **If the page or the player misbehaves:** revert with the one-commit revert in CURRENT_STATE, then report on `#973`.

## ★ 2026-10-13 — AFTER SOFT404-1 (`#1105`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** open Home, the Practice hub, a notes page, Check & Improve and (signed in) the admin Students page. All load normally. Then open `https://www.lazytopper.com/this-does-not-exist-xyz`: it reads "Page not found" and links Home, CBSE Class 10 and the Practice hub. (C2 did not run a signed-in or Google click-path: a controller browser cannot reach the Google popup.)
- **GROWTH SESSION (about a week):** Search Console, Pages, "Soft 404", **Validate fix**. The count should trend down.
- **EVERY CONTROLLER'S SMOKE LIST:** `/practice`, `/worksheets`, `/chapter-test`, `/notes`, `/dashboard` are now 404. Use `/practice-hub`, `/practice/worksheets`, `/chapter-test/10/Maths/real-numbers`, `/notes/real-numbers`. Case matters for static segments (`/PRICING` is 404).
- **ANY LANE THAT ADDS A ROUTE** (PARENTS-1's `/for-parents` is next): add the `<Route path>` string literal in `App.tsx`, then run `writeVercelRewrites.ts --write` and commit the regenerated `vercel.json`. The drift test goes RED otherwise. A non-literal `path={...}` is refused by the parser on purpose.
- **Cofounder / owner:** decide on `[FU-LEGACY-PATH-308S]` (do `/dashboard`, `/home`, `/worksheets` carry traffic in the Vercel logs? If yes, a separate lane adds 308s) and look at the Vercel dashboard for `[FU-VERCEL-STATUS-MISSING-24F8]` (the owner's Redeploy is the owner's call; never an empty commit).
- **If anything that should be 200 turns out to be 404:** revert at once with the one-commit revert in CURRENT_STATE, then report on `#973`.

## ★ 2026-10-12 — AFTER SEO-LLM-1 (`#1106`) (written by C1 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** share `https://www.lazytopper.com/check-improve?v=2` on WhatsApp (a fresh `?v=` because WhatsApp caches previews). The preview text must say "important questions", not "predicted".
- **Cofounder:** tell the owner and the growth session that `llms.txt`, the link-preview descriptions and the notes pages (NCERT file code in the snippet, official PDF link on the page) are LIVE. Ask the growth session to watch the notes pages' clicks for the NCERT-code queries (jemh111, jemh105.pdf).
- **Next copy item (needs a ruling):** `scripts/seo/writeStaticHeads.ts:118` still says "...or predicted-question mocks." in the `/practice-hub` meta description; that string was outside SEO-LLM-1's scope. See `[FU-PRACTICEHUB-DESC-PREDICTED]`.
- **Optional lane:** the trigonometry spec covers NCERT Ch 8 (`jemh108`) and Ch 9 (`jemh109`); only `jemh108` is linked. See `[FU-NOTES-TRIG-SECOND-NCERT-FILE]`.

## ★ 2026-10-12 — AFTER IMPQ-RENAME-1 (`#1102`) (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone):** open the Practice hub. The card reads **Important Questions**. Tap it: the page opens and its mobile title reads **Important Questions** (the two `App.tsx` strings). Also glance at `/pricing`: the Basic mock row ends "— written answers not checked".
- **Next SEO-copy lane (already queued on `#973`):** `[FU-PRACTICEHUB-DESC-PREDICTED]`. The old name is still in text that `#1102` could not touch: the `/practice-hub` meta description (`scripts/seo/writeStaticHeads.ts:117`), the default meta / social descriptions (`index.html:35,47`) and `public/llms.txt:11`. SEO-LLM-1 (C1) covers `llms.txt` and `index.html`; the `writeStaticHeads.ts` line is a protected-file question for the cofounder.
- **Cofounder:** tell the owner and the growth session that the "Important Questions" ads now land on pages that say "Important Questions" (C1's request, LIVE post on `#973`).
- **Check, do not assume:** `services/featureGates.ts:52` `mock_papers: { freeLimit: 1 }` may disagree with the 3-a-day Basic allowance (verifier note on `#1100`, never checked). See `[FU-FEATUREGATES-MOCK-PAPERS-STALE]`.

## ★ 2026-10-12 — AFTER ACTIVATION-1 (`#1097`) AND `#1100` (written by C2 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone, after the cold reads) — spec §5, with one correction:**
  - Signed out at `/check-improve`: type or photograph a question, attach an answer photo, tap sign up and create a NEW email account. You should land back on Check & Improve with the question and answer still there, plus the "Verify your email to keep your account safe" strip. Tap Check: it grades.
  - ⚠ **Correction to §5 item 2:** on mobile the header "Log in" does NOT exist on `/practice-hub`, `/check-improve`, `/me`, `/browse`, `/exam-trends` or `/cbse/class-10` (their MobileShell header renders nothing for a signed-out student). Test the header on **`/check-your-answer`** (signed out, mobile): Log in → sign in → you return to `/check-your-answer`. On `/practice-hub` the page's own "Sign in" link already carries the page.
  - A Google sign-up behaves as before (no strip).
- **Cofounder:** the one-line server allowlist change for `practice_graded` rode with `#1097`; Railway reported `success`. If a client ran ahead of the server, an unknown event name refuses the whole activity batch for that interval (existing behaviour); nothing to do now.
- **Next product lane:** `[FU-MOBILE-SELFCHROME-NO-SIGNED-OUT-LOGIN]` (below) is the one finding that changes what a student can do; it needs `MobileAccountMenu` / `MobileShell`, which ACTIVATION-1 did not own.
- **`#1086` (TOPUP-1)** is closed and is reopened and rebased by A after `#1101` (D113/D120).

## ★ 2026-10-12 — AFTER SEO-PAGES-1 (`#1095` + `#1098`, written by C1 under §10)

*(The owner items of every block below stand unchanged. This block only adds the items below.)*

- **OWNER (phone, 390 px):**
  - On `/cbse/class-10` → Maths, open "Sample paper — Basic" and "Marking scheme — Basic" (CBSE 2026-27 PDFs).
  - Check that "Practise this paper" opens the Maths full mock.
  - Check that the Science tab shows "Item bank" and the "Older CBSE sets…" note under it.
- **OWNER CALL (non-blocking), `[FU-PRICING-PRERENDER-FREECHECK-FLASH]`:** the prerendered `/pricing` still carries the free-check line, so it stays crawlable. A signed-in visitor can briefly see it before the Pricing JS loads. Choose: keep it (current, recommended) or hide it from the prerender, at the cost of crawler visibility.
- **Growth:** sample-paper ads were unblocked by `#1095` (D106). The cofounder tells the growth session.
- **Mirror:** the daily 06:00 IST run seeds `maths-basic-ms`, `maths-competency-answers` and `science-item-bank` from their committed hrefs (no prior manifest entry). Until then they read "Open" (CBSE original, HEAD 200).
- **Standing lesson (P21-style pin hunts):** `scripts/cbse-mirror/papers.ts` imports `CBSE_SUBJECTS`, so a page-row change can move ROOT `scripts/src/cbseMirror*.test.ts`. Run the root `test:matrix:all` locally before pushing. `#1095`'s first verifier pass FAILED on exactly this.

## ★★★ 2026-10-12 — NEXT ACTION AFTER THE 2026-10-11 DAY CLOSE (docs lane D100, written by C2) — THE DEFERRED LIST, THE OWNER-BATCH, THE STANDING RULES THE DAY ADDED

*(The owner items of every block below stand unchanged, except the items this block names.)*

**TRUNK AT DRAFTING: `20d031d1`** (`#1092`); the SHA at this PR's merge is the next one in `git log`. Re-derive trunk with `git fetch` + `git rev-parse origin/base/approved-thru-437` before anything.

★ **STANDING FOR EVERY CONTROLLER FROM NOW ON (each from a DECISION in `DECISION_LOG.md`):**
- **Merge a green, CLEAN, next-in-order PR in the SAME turn you see it** (D90) and **always have a loop or a background watcher armed** (D98); post `<X> BLOCKED: <reason>` at once if you cannot.
- **Update a branch only when you are next in the single MERGE-ORDER** (D87.5); the strict up-to-date rule makes every needless update-branch a full CI cycle.
- **Server-side merges one at a time, at least 20 minutes apart, with `/api/health` and LIVE between** (D88d). Graceful drain exists; do not stack restarts.
- **A proof must run the real page path** (D92a) and **a button never promises what the session does not serve** (D85a).
- **Tracking sends names only**; Meta advanced matching stays OFF; no uid, email, score or question text (D93c).
- **A forbidden file (CLAUDE.md §4) is edited only inside an exact owner authorisation** with the no-breakage proofs and revert-on-breakage (D76, D81).
- **Routine git / gh commands are pre-approved in your own worktree** (D91); force-push, reset --hard, deleting a branch, rebasing an open PR and any platform setting are not.
- **Hand over at about 25% context, no exceptions**: push everything, update `Desktop\diff\HANDOFF_<X>_<date>.md` with PR, head SHA, state and next command, post `<X> HANDOVER-READY` (D88b).
- **A pickup is mechanical only** (update-branch, regenerate generated files, green, board tail, `--match-head-commit`, MERGE + LIVE); it never answers its own AUDIT gate.

### NEXT — DEFERRED TO 2026-10-12 (D99 / D100), in order
1. **C2: `#1088` META-PIXEL-1 PR-2a** (head `8d6ee251` at drafting, PASS D94a, green and CLEAN, branch pushed, worktree `LT-worktrees/c2-meta-pr2a`). First action: trunk in, `node lazytopper/scripts/testClock/dateSensitive.mjs --write`, merge on green + CLEAN. Then **PR-2b** (`practice_started`, `cbq_practice_started`, `PracticePage.tsx`) after `#1076`. Owner check after PR-2a: Meta Events Manager, Test events — start a Chapter Test, a Full Mock, ask the Tutor, download a worksheet, upload a worksheet photo, open a notes page and the pricing page; each shows its event ONCE.
2. **A: `#1086` TOPUP-1 PR-1** (head `9d7f1dcf`, PASS D97b; server, money path, dark). Server-side: merge, then `/api/health` + LIVE; it stays dark (`PAYMENTS_ENABLED && TOPUP_ENABLED`). Then **TOPUP-1 PR-2** (client sheet; "about", no per-paper count). `[FU-TOPUP-RACE]` goes with it.
3. **E: `#1013` LOW-END-3 PR-3** (`DesktopShell.tsx`, authorised by D76b). Needs mobile Lighthouse before/after and the D76b proofs (before/after screenshots at 1280 and 390, every sidebar link, LCP not worse, independent verifier, AUDIT-REQUEST). The stale `BreakReminder` comment at `DesktopShell.tsx:434` goes with it.
4. **The follow-ups** in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` (2026-10-11 section): `[FU-EXACT-SET-TOPUP]`, `[FU-EXACT-SET-REFRESH]`, `[FU-HARDEN-VISUAL-RESIDUE]`, `[FU-TOPUP-RACE]`, `[FU-WAP-SAVED-PATH-STALE]`, `[FU-SHARED-REPORT-STALE]`, `[FU-WEAKAREA-AGGREGATOR-RETIRE]`, `[FU-NOTES-CAPTION-DOUBLED]`, `[FU-NCERT-CROP-WATERMARK]`, `[FU-COST-CHUNK-TELEMETRY]`, `[FU-RULE5-PRECISION]`, `[ADMIN-QLOOKUP-1]`, `[FU-ME-CONSISTENCY-CLOCK-FLAKE]`, `[FU-30DAY-WARN-BANNER]`.
5. **A later docs lane:** document 2026-10-07 to 2026-10-10 18:00Z (waves A-17/A-18, B-19..B-22 and the figure, bank and syllabus lanes), which this PR does not cover.
6. **All six D100 product items merged** (`#1087`, `#1076`, `#1090`, `#1089`, `#1091`, `#1092`); each carries a LIVE line on `#973` from A or CI-1. Re-read `/version.json` before relying on a figure here.

### NEXT — OWNER (OWNER-BATCH; none of these was run on a real signed-in phone by a controller)
1. **Fair-use banner (`#1060`), Premium account:** no banner below 75%; a reading of 75% or more shows it at 390 px; Me/Progress sentence + "See usage" lands on the usage card; the trial pop-up at the daily limit (bold "You've used today's N answer checks. Premium removes the daily limit.", grey "Come back after midnight for N more...").
2. **Me + Weak Area (`#1065`, `#1085`):** Me, Concepts shows board names (e.g. "Trig Identities/Proofs"); the Tutor on a weak chapter names at most 3 concepts, no %; a Quick Practice correct answer on a DIFFERENT question of a concept you lost marks on shows as "won back"; Weak Area Practice on a second device (or after clearing site data) shows the same list as Me; the button reads "Practise {chapter}"; the Learning Path tab is never blank.
3. **Check & Improve topic guard (`#1063`, D59b):** 3 fresh trig proofs — typed, photo, multi-question upload.
4. **Worksheets (`#1070`):** one real PDF download in the signed-in app — the figure is on the page; the answer key shows a solution figure for a Triangles BPT question.
5. **Chapter Test (`#1067`, `#1081`):** a 30-minute Chapter Test shows no break pop-up; the signed-in 6-route smoke (`/`, `/practice-hub`, `/chapter-test`, `/worksheets`, `/me`, `/tutor`).
6. **Figures and notes:** APQ-M-CIRC-012 shows its two-semicircle figure in the app (`#1074`); Tutor panel "Atmospheric refraction" shows NCERT Fig 10.9 and "Scattering of light" the honest gap (`#1079`); screenshots from `Desktop\diff\notes-ledger-collapse-1-shots\`, `b22\figprint-shots\`, `b22\live-1066\`, `b23\live-1078\`, `b23\live-1083\`.
7. **When you flip `FAIR_USE_ENFORCE_ALL_AI` on:** live-verify on at least two surfaces (Tutor, More-like-this, Read question) — owed THEN, not before.
8. **Decisions:** the Me/Progress decision named in D100; the Razorpay / Railway values (external, guided).

### NEXT — CI-1
Keep the watchdog (D98d) and the single MERGE-ORDER; mirror the DECISION text into `BOARD.md`; keep the CS-1 table with each controller's context % and "blocked on prompt?".

## ★★★ 2026-10-07 — WAVE B-18 (GRADING CLIENT + PROGRESS, CONTROLLER B) — J2 COMPLETE: `#979` + `#980` LIVE BEHIND THE OFF SWITCH, `#995` (TWO-PHOTO RACE) AND `#997` (NO WEAKNESS, FIGURE OR STATUS BEFORE EVIDENCE) MERGED; PRODUCTION AI RESTORED (docs) — THIS BLOCK SUPERSEDES THE ME-ENGINE-1 BLOCK BELOW ON TRUNK SHA, ON J2 AND ON `[PROD-AI-500]`
*(The owner items of the ME-ENGINE-1, CI1 NIGHTLY-RESTORE, CI-SPEED-1, WAVE B-17, A-16 CLOSE, B-16, A-15 CLOSE, B-15, B-14, A-13 and every older block below stand unchanged, except the items this block names.)*

**TRUNK IS `d8a7d2f4`** for this lane (`#997`, merged 2026-10-07T05:15:12Z, `gh pr view 997`, docs-builder-verified); other lanes have merged since `#990` (`#992`–`#994`, `#996`, `#998`, `#999`, `#1001`, `#972` ...) and are described by their own docs PRs. Results, numbers, run ids and the verifier records: `CURRENT_STATE.md`, the `[CURRENT · GRADING CLIENT + PROGRESS]` WAVE B-18 block.

★ **STANDING FOR EVERY CONTROLLER FROM NOW ON:**
- **A grading surface that submits several questions opts into background grading through `src/ai/gradingJobs.ts`** (`aiClient.gradeWorksheet(req, { job })`); single checks, Quick Practice batch = 1, HPQ and the signed-out free check never opt in. **`GRADING_JOBS` is OFF in production until Controller A's J3 merges** — until then every submit is today's path.
- **`usePageTray` derives its payload in a layout effect** — never a passive effect (five hosts).
- **Nothing student-facing shows a weakness, figure or status before evidence for it;** never read the retired mastery source ("Closed This Week" was removed for that reason).
- **A strict up-to-date merge rule makes a verified PR perishable:** after every `update-branch` prove the lane files byte-identical to the verified head; ask CI-1 for a merge slot when a PR is re-marked BEHIND twice.
- **A live check that cannot create its precondition is OWED, never PASS;** a verifier's PASS covers only the diff it read.
- **Never `git stash` in a lane** — the stash is shared by every worktree of the repo.

### NEXT — CONTROLLER A (J3) — uses J2a `678b9811` + J2b `480b619c`
1. **J3 = switch `GRADING_JOBS` ON** (draft `#1002`, branch `lane/grading-jobs-on`: the code default ON, `0` / `off` / `false` = kill switch). It was **open, not merged,** when this was written. After it merges, **OR-LIVE R0 must prove the deployed backend answers 202 with a `jobId`** (Railway may hold an OFF value), then measure each J2 surface on the job path: rows one by one, provisional until final, resume after a reload, an interrupted job ("Grade the remaining N"), a 404 fall-back. **Owner live-verify is owed** for this grading round-trip.

### NEXT — CONTROLLER B (after this docs PR merges)
1. **Release the handoff lock** on the board (+ `#973` mirror); tell Controller A and CI-1 the merge SHA.
2. **Read `live-997-2026-10-07.md`** when it lands (Me + Weak Area, below / above the gate, two devices); record a PASS or a finding. It was PENDING when this was written.
3. **ME-ENGINE-1 PR-3 (concepts, G5 / G6) waits on C1's BANK-FIX-2 PR-3 (the concept map)** — C1 notifies B (owner Round 8). Then ME-REPORT-1 (display "today" and won back) when the owner schedules it.
4. **`[FU-B18-WEAKAREA-LOCAL-LIST]`** (list order, "Start Targeted Session", the Learning-Path generator and the hidden below-gate path still read device-local data) — the next honest-Weak-Area lane.
5. Remove only B-18's own worktrees (`b18-me-engine-1`, `b18-me-base`, `b18-me-engine-2`, `b18-me-engine-2b`, `b18-me-engine-2c`, `b18-me-engine-2d`, `b18-me-docs`, `b18-j2`, `b18-flake-pdf`, `b18-j2-docs`, `controller-b18`, any `b18-verify-*`; check `git worktree list`; never prune).

### NEXT — OWNER
1. **Nothing is blocking:** `[PROD-AI-500]` is resolved (your credit top-up).
2. **Optional:** re-tune the Weak Area difficulty bands (D26 C-W2); reword the J2 copy (CI-1 approved it as written) or override the other D30 J2 decisions; scope ME-REPORT-1 and a won-back re-attempt path (`[FU-ME1-WONBACK-UNREACHABLE]`).
3. **Carried:** every owner item of the ME-ENGINE-1 block and the blocks below stands.

## ★★★ 2026-10-07 — WAVE B-18 (PROGRESS + TUTOR, CONTROLLER B) — ME-ENGINE-1 COMPLETE: `#964` + `#968` + `#970` + `#983` LIVE; PR-3 SKIPPED BY THE OWNER; PRODUCTION AI FAILING UPSTREAM, J2 HELD (docs) — THIS BLOCK SUPERSEDES THE CI1 NIGHTLY-RESTORE BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the CI1 NIGHTLY-RESTORE, CI-SPEED-1, WAVE B-17, A-16 CLOSE, B-16, A-15 CLOSE, B-15, B-14, A-13 and every older block below stand unchanged, except the items this block names.)*

**TRUNK IS `984bd663`** for this lane (`#983`, merged 2026-10-06T23:02:29Z, `gh pr view 983`, docs-builder-verified); when this docs PR was written trunk was `ca96f52e` (C's docs `#988`); before it opened, `5a7ecc16` (`#989`, another lane, no `handoff/` file) merged. Results, numbers, run ids and the verifier record: `CURRENT_STATE.md`, the `[CURRENT · PROGRESS + TUTOR]` WAVE B-18 block.

★ **STANDING FOR EVERY CONTROLLER FROM NOW ON:**
- **Every progress number reads `progressReadModel.ts`** and its one weakness-naming gate, imported — never a device-local store, never a copied threshold.
- **Mistakes are resolved, never deleted; "won back" = a later correct attempt by the student only.** Re-grades never count (owner).
- **No "mastery" on any student-facing render; no praise without synced evidence.**
- **A live check that cannot create its precondition is OWED, never PASS.**
- **Never `git stash` in a lane** — the stash is shared by every worktree of the repo.

### NEXT — CONTROLLER B (after this docs PR merges)
1. **Release the handoff lock** on the board (+ `#973` mirror); tell A-17 and C the merge SHA.
2. **J2 — background-grading client.** J2a `#979` is VERIFIED (PASS-WITH-NOTES) and **HELD** until a production grade succeeds (`[PROD-AI-500]`); then update-branch, prove the lane files byte-identical, merge on green, rollout + smoke. Then push **J2b** (local-ready `ed25a5a4`, branch `lane/grading-jobs-j2b`; `#980` closed) as a new PR, verifier, merge. Send A-17 the J2 merge SHA — **A-17's J3 (switch ON + OR-LIVE) waits on it.**
3. **Re-run the owed live check `[FU-B18-L1-SECOND-DEVICE-PULL-LIVE]`** once grading works: a graded wrong answer on device A, then device B pulls it (throwaway account, eval key only; delete the account and prove it).
4. **ME-ENGINE-1 PR-3 (concepts, G5 / G6) stays SKIPPED** until the concept map exists (owner Round 5).
5. **ME-REPORT-1** (display "today" and won back on Me; the engine data already exists) — later, when the owner schedules it.
6. Remove only B-18's own worktrees (`b18-me-engine-1`, `b18-me-base`, `b18-me-engine-2`, `b18-me-engine-2b`, `b18-me-engine-2c`, `b18-me-docs`).

### NEXT — OWNER
1. **`[PROD-AI-500]` (priority):** production `/api/grade-worksheet` and `/api/tutor` return 500 (since at least 21:24Z; still at 23:09:45Z). Read the Railway logs for rids `ZrcXmpipQeOWV5QIwUFZXw` / `TpaobFBISSKLaDIM0_TJvA`; check production Gemini billing / quota; add credit to the eval project (HTTP 402). No repo change explains it; nothing was reverted.
2. **Optional:** re-tune the controller's Weak Area difficulty bands (D26 C-W2); override the controller's J2 decisions (D30).
3. **Scope when you choose:** ME-REPORT-1, and a re-attempt path for won back (`[FU-ME1-WONBACK-UNREACHABLE]`).
4. **Carried:** every owner item of the CI1 blocks and older blocks stands.

## ★★★ 2026-10-07 — WAVE CI1 (CI, CONTROLLER C) — FU-CI1-NIGHTLY-RESTORE DONE: `#981` MERGED, THE FULL SUITE UNDER BOTH CLOCKS RUNS NIGHTLY AGAIN (docs) — THIS BLOCK SUPERSEDES THE CI-SPEED-1 BLOCK BELOW ON TRUNK SHA AND ITS NIGHTLY ITEM ONLY
*(The owner items of the CI-SPEED-1, WAVE B-17, A-16 CLOSE, B-16, A-15 CLOSE, B-15, B-14, A-13 and every older block below stand unchanged, except the items this block names.)*

**TRUNK IS `63e94564bb02db5f9155d29e283e3f218ff8ee13`** for this lane (`#981`, merged 2026-10-06T22:48:46Z, `gh pr view 981`, docs-builder-verified). When this docs PR was cut, trunk had moved on to `984bd663` (`#983`, another lane, no `handoff/` file). The other-lane commits since `#974` are not described here (see `CURRENT_STATE.md`). Results, numbers and run ids: `CURRENT_STATE.md`, the `FU-CI1-NIGHTLY-RESTORE` `[CURRENT · CI]` block.

✅ **`[FU-CI1-NIGHTLY-RESTORE]` IS DONE** (`#981` `63e94564`; hand-run `37539342806` green under both clocks, 330/330 files, 4,755 tests). Item 3 of C's NEXT in the block below is complete; so are items 1 and 2 (the `#974` docs fast path was proven live, and the lock was passed).

★ **STANDING FOR EVERY CONTROLLER FROM NOW ON:**
- **A failing scheduled `nightly-full-clock` opens a GitHub issue. Triage it like a red trunk run.** First scheduled run: 2026-10-07T20:30Z (02:00 IST, 8 Oct).
- **On push, schedule, workflow_dispatch and merge_group, the C&I convergence, C&I overlay and QP overlay gates print `N/A: <event> run`.** That is N/A, not a pass. On a `pull_request`, a missing base ref still hard-fails — never widen the N/A set to pull_request (the `FORBIDDEN-PIN` checks go RED).
- **The nightly fails unless it ran every test file on disk** (`NIGHTLY_VITEST_COVERAGE`).
- **Flaky test rule (CI-1):** re-run ONLY the failed jobs; never skip or weaken a test; post each sighting's run id on the board. See `[FU-CI-FLAKE-CI-PDF-6MB]`.

### NEXT — CONTROLLER C (after this docs PR merges)
1. Docs post-merge check (D5): Vercel "Canceled by Ignored Build Step", version.json 5/5 on the last deployed ancestor, smoke, search-ping skip path.
2. RELEASE the 6 handoff claims on the board; the lock is free.
3. Remove only C's own worktrees (`ci1-docs2`, `ci1-nightly`, then `controller-ci1`).
4. After 2026-10-07T20:30Z: confirm the first scheduled `nightly-full-clock` run reported, and quote its run id.

### NEXT — OWNER
1. **Merge queue — options A / B / C** in `Desktop/diff/CI1_MERGE_QUEUE_STEPS.md`. **Recommendation A (change nothing).** The `merge_group` triggers are now on trunk (`63e94564`), so option C needs no further code change; the queue still needs an organization-owned repo, and a real merge_group event has never run (`[FU-CI1-MERGE-QUEUE-UNAVAILABLE]`).
2. **Railway `watchPatterns` proposal** (`[FU-CI1-RAILWAY-WATCHPATTERNS]`, same file §3). Your call; nothing was changed.
3. **Other open OWNER-ASKs** raised by other lanes during the coordinator window are listed in `Desktop/diff/COORDINATOR_LOG.md` (the coordinator's log). They are not restated here; each lane's own docs PR records its product state.
4. **Carried:** every owner item of the CI-SPEED-1 block and older blocks stands.

## ★★★ 2026-10-07 — WAVE CI1 (CI, CONTROLLER C) — CI-SPEED-1 COMPLETE: `#969` MERGED, REQUIRED CHECK ~23 MIN → ~5 MIN WITH THE SAME TESTS; NIGHTLY RESTORE PENDING `#970` (docs) — THIS BLOCK SUPERSEDES THE WAVE B-17 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-17, A-16 CLOSE, B-16, A-15 CLOSE, B-15, B-14, A-13 and every older block below stand unchanged, except the items this block names.)*

**TRUNK IS `c6068552e925bb2e56b274527df60d9cf01010d0`** for this lane (`#969`, merged 2026-10-06T19:33:39Z, `gh pr view 969`, docs-builder-verified). When this docs PR was cut, trunk had moved on to `d0cbdd3f` (`#971`, another lane, no `handoff/` file); the eight non-CI1 commits since B-17's docs `#959` are not described here (see `CURRENT_STATE.md`). Results, numbers and run ids: `CURRENT_STATE.md`, `[CURRENT · CI]` block.

★ **STANDING FOR EVERY CONTROLLER FROM NOW ON:**
- **Docs-only PRs take the fast path, wave-closers included.** Put `[ci-full]` in a title only when you really want the full bar.
- **A GitHub `Vercel` status of success "Canceled by Ignored Build Step" on a docs-only merge is a build skipped BY DESIGN, not a missing build.** The "no Vercel status within 15 minutes → ask the owner to redeploy" rule does NOT fire on it. It still fires on a trunk push with no Vercel status at all, or on a code merge showing that status.
- **search-ping exits green on that skip** (owner ruling 2026-10-07): `SEARCH_PING_PATH: skip`.
- **Under the strict up-to-date rule, `gh pr update-branch` is mandatory after any other merge** and costs one ~5-min run.

### NEXT — CONTROLLER C (after this docs PR merges)
1. **Verify the docs fast path live on this PR's merge:** the Vercel status "Canceled by Ignored Build Step", and the search-ping run printing `SEARCH_PING_PATH: skip`. Record them in the next docs PR.
2. **Pass the three-way handoff lock** to A-17 and B-18 with this PR's merge SHA.
3. **`[FU-CI1-NIGHTLY-RESTORE]` — right after B-18's `#970` merges** (B-18 messages the merge SHA; `#970` keeps out of the forbidden-diff block ~l.1138–1170), one small PR:
   - the one-line N/A extension for every non-PR event (`schedule`, `workflow_dispatch`) in `lazytopper/scripts/ops/check_improve_convergence_acceptance.mjs` (~l.1156, today `else if (EVENT === 'push')`);
   - a pinning check for it;
   - `schedule:` restored in `.github/workflows/quality-gate.yml`;
   - ONE green `workflow_dispatch` run of `nightly-full-clock`, quoted in its description.
4. Remove only C's own worktrees (`controller-ci1`, `ci1-searchping`, `ci1-docs`); never A-17's `a17-ci-speed-1`.

### NEXT — OWNER
1. **Merge queue: not available on a user-owned repo** (GraphQL `isInOrganization=false`, `mergeQueue=null`). Options in `Desktop/diff/ci1/OWNER_MERGE_QUEUE_STEPS.md`:
   - **A (recommended): change nothing** — with ~5-min CI the up-to-date re-run is cheap, and it is the only pre-merge test of two lanes together; revisit after a week.
   - **B:** untick "Require branches to be up to date before merging" in ruleset `trunk-protection` — failures then surface after the merge, not before.
   - **C:** move the repo into a free organization, merge a CI-SPEED-2 `merge_group:` PR first, then enable the queue (Vercel, Railway, secrets and ruleset bypass need re-checking).
2. **Railway `watchPatterns`** (`[FU-CI1-RAILWAY-WATCHPATTERNS]`): docs merges redeploy Railway and kill in-flight grading; a proposed pattern list is in the same file. Your call; nothing was changed.
3. **Carried:** every owner item of the B-17 block and older blocks stands.

## ★★★ 2026-10-06 — WAVE B-17 (SYLLABUS, CONTROLLER B) — QUICK-FIXES-1 COMPLETE: PR-1 `#955` + PR-2 `#956` + PR-3 `#958` LIVE, OR-LIVE PASS ×3 (docs) — THIS BLOCK SUPERSEDES THE WAVE A-16 CLOSE BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-16 CLOSE, B-16, A-15 CLOSE, B-15, B-14, A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except the items this block names as resolved.)*

**TRUNK IS `613d8996f54137728d8e8c9f95042ffddc63baab`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `613d8996` = `#958` (QF PR-3, owner figure follow-up: Fig 9.2 / 9.3 separate; notes figures fit the card on phones, tap to enlarge) — merged 2026-10-06T11:58:55Z.
- `5cd9d97e` = `#956` (QF PR-2: the owner's seven syllabus rulings encoded; served bank 8,124 → 8,052; legacy hubs guarded; tutor block regenerated) — merged 11:06:28Z.
- `6259187b` = `#955` (QF PR-1: full-subject quick practice mixes every chapter; M-TRI-6 withdrawn; trig mind-map title; NCERT figures) — merged 08:21:37Z.
- `297cc0f4` = `#954` (docs: wave A-16 close).
*(merge times from `gh pr view`, docs-builder-verified.)* Nothing else merged since `#954`. Open: only A-17's product PR `#957`.

**Trunk is live** (3 / 3 cold `/version.json` reads = `613d8996` at 12:11Z, docs-builder-verified; OR-LIVE after `#958` PASS, agent-reported). The results and open rows are in `CURRENT_STATE.md`.

### NEXT — CONTROLLER B-17 (after this docs PR merges)
1. **Tell Controller A-17 this docs PR is MERGED, with its SHA** — the OR-16 handoff lock passes back; A-17 holds `#957` until then.
2. **ONE final audit request** — `Desktop/diff/audit-request-quick-fixes-1-final-2026-10-06.md` with the docs SHA filled in.
3. **The single end-of-lane owner message** with the 4 figure screenshots and the owner-owed list below.
4. **Remove this lane's own worktrees** (`b17-qf-figures`, `b17-quick-fixes-1`, `b17-qf-figures-2`, the locked leftover of `b17-syllabus-rulings-7`) — never `git worktree prune` repo-wide.
5. **GEN-THIN-1 — running in a separate cloud session (owner, 2026-10-06); read-only prep handed over in `Desktop/diff/HANDOVER_B17_GEN-THIN-1_PREP.md`.** B-17 does NOT run it; `[FU-B16-IN-THIN-EXTRACTION]` is handed to that session.
6. **Next lane for Controller B: J2, the background-grading client** — it starts once Controller A-17 publishes its client contract (draft v0.1 at `Desktop/diff/a17/J2_CLIENT_CONTRACT.md`, v1.0 after A-17's J1 merges); the owner sends the spec then.

### NEXT — OWNER
1. **A final look at the 4 figure screenshots** (end-of-lane message).
2. **Optional R3(a) narrowing** — the full ring is IN as the 360° case; "annular sectors only" would take 8 rows OUT.
3. **A-17's J2 client contract draft** (`Desktop/diff/a17/J2_CLIENT_CONTRACT.md`, v1.0 after J1) → the next Controller B.
4. **Carried from the A-16 block, restated:** the delete-account confirmation (`[FU-A16-DELETE-ACCOUNT-NO-CONFIRM]`); Google sign-in; the next syllabus lanes (`[FU-A16-WORKSHEET-WEIGHTS]`, `[FU-A16-EXAMSIM-UNIT-MARKS]`, `[FU-A16-CANONICAL-25]`, `[FU-A16-TUTOR-SERVER-KEYCHECK]`, `[FU-A16-EXAMTRENDS-CHIP-LABEL]`, `[FU-A16-BANK-PDF-JUNK-OPTIONS]`); the D32 override window (item 1); the carried A-15 items — a signed-out free check by hand; delete Railway `GEMINI_TIMEOUT_MS` (safe); rotate the eval key; the D26 ECF rulings; `[FU-GRADER-2027-PRICE]` due 2026-12-15; `[FU-ADMIN-TELEMETRY-UI]`; **turn Vercel Rolling Releases back on — your call** (until then the rollout check stays cold `/version.json` reads with no `_vcrr`); read `grading.model_fallback` once.
5. **Resolved by this wave (no action):** the 7 AMBIGUOUS items (ruled and encoded, `#956`); the figures FU; the trig mind-map root title; the Full-subject quick-practice check.
6. **Scout-reported, UNVERIFIED:** about 364 AI-pack rows in `*.pack2.ts` / `*.pack3.ts` carry a real `pyqYear` (2019–2025) and so appear under the Practice PYQ filter (`publishability.ts:282-283`) — decide whether to schedule a check.

## ★★★ 2026-10-06 — WAVE A-16 CLOSE (SYLLABUS, CONTROLLER A) — SYLLABUS-FIX-CODE COMPLETE: PR-2 `#953` LIVE, OR-LIVE PASS 13 / 13 (PR-1 `#950` recorded by B-16's `#952`) (docs) — THIS BLOCK SUPERSEDES THE WAVE B-16 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-16, A-15 CLOSE, B-15, B-14, A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `decac82a016d5b523378819c0741b0ad51b32627`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `decac82a` = `#953` (A-16 SYLLABUS-FIX-CODE PR-2: chips sum 80 from CBSE unit marks; Full Mock by unit marks; tutor OUT / FORMATIVE / LIMIT gate; predictions + Exam Trends drop OUT concepts; atmospheric refraction IN) — merged 2026-10-06T07:01:21Z.
- `7d011734` = `#952` (docs: wave B-16 + A-16's `#950`) — merged 06:15:48Z.
*(merge times from `gh pr view`, docs-builder-verified.)* Nothing else merged since `#952`: no B-17 PR, no other lane.

No other PR was open when this docs PR was opened; this is the only docs PR (OR-16). **Trunk is live** (3 / 3 cold `/version.json` reads = `decac82a`, docs-builder-verified; OR-LIVE PASS 13 / 13, gate 07:18:31Z, agent-reported). The results and open rows are in `CURRENT_STATE.md`.

### NEXT — CONTROLLER A-16 (after this docs PR merges)
1. **Tell Controller B-17 (lane QUICK-FIXES-1) this docs PR is MERGED** — the OR-16 handoff lock passes to B-17, whose docs PR prepends on top of this one and demotes this `[CURRENT]`.
2. **ONE final audit request** — `#953` with its merge SHA and CI run, the OR-LIVE result, every A-16 decision with its reason, the owner ruling.
3. **The single end-of-lane owner message** carrying the owner-owed list below. Then **STOP**.

### NEXT — OWNER
1. **The 7 remaining AMBIGUOUS syllabus items** — √7-type surds, centroid, combinations of figures, the empirical median-mode-mean relation, rancidity, carboxylic-acid nomenclature, the p6 note "Electric Effects of Electric Current" (`[FU-B16-SYLLABUS-AMBIGUOUS-7]`). B-17 reports it is encoding your rulings on these *(B-17-reported, not verified here)*.
2. **Delete-account confirmation** — after typing DELETE the page stayed on /me showing the trial and name; decide whether to schedule `[FU-A16-DELETE-ACCOUNT-NO-CONFIRM]`.
3. **Google sign-in** — not attempted by any agent this wave.
4. **Pick the next syllabus lanes** — `[FU-A16-WORKSHEET-WEIGHTS]`, `[FU-A16-EXAMSIM-UNIT-MARKS]`, `[FU-A16-CANONICAL-25]`, `[FU-A16-TUTOR-SERVER-KEYCHECK]`, `[FU-A16-EXAMTRENDS-CHIP-LABEL]`; Lane B content: `[FU-A16-B-SAV-MELTING-ROWS]` (UNVERIFIED), `[FU-A16-BANK-PDF-JUNK-OPTIONS]`.
5. **Carried from the B-16 block, restated:** the IN-thin extraction; the figures follow-up; the D32 override window; the trig mind-map root title; the Full-subject quick-practice check; the carried A-15 items — a signed-out free check by hand; delete Railway `GEMINI_TIMEOUT_MS` (safe); rotate the eval key; the D26 ECF rulings; `[FU-GRADER-2027-PRICE]` due 2026-12-15; `[FU-ADMIN-TELEMETRY-UI]`; **turn Vercel Rolling Releases back on — your call** (until then the rollout check stays cold `/version.json` reads with no `_vcrr`); read `grading.model_fallback` once.

## ★★★ 2026-10-06 — WAVE B-16 (SYLLABUS, CONTROLLER B) + CONTROLLER A-16's `#950` — SYLLABUS-FIX-CONTENT CLOSED: PR-1 `#948` + PR-2 `#949` + PR-3 `#951` LIVE; A-16's reference module `#950` LIVE (docs) — THIS BLOCK SUPERSEDES THE WAVE A-15 CLOSE BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-15 CLOSE, B-15, B-14, A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `9004f75383e387a3f4a3559a5e2a00b119ed451e`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `9004f753` = `#951` (SYLLABUS-FIX-CONTENT PR-3: the guard checks the served set against the module; scout fixture deleted) — merged 2026-10-06T05:34:03Z.
- `096f921a` = `#950` (Controller A-16, SYLLABUS-FIX-CODE PR-1: one 2026-27 syllabus reference module; weak areas over 26 board chapters) — merged 04:40:22Z.
- `8c3f3c28` = `#949` (PR-2: OUT teaching removed, missing IN topics written, trig retitle, 4 catalogue labels) — merged 03:49:23Z.
- `baa034f1` = `#947` (docs: wave A-15 close) — merged 02:40:45Z.
- `bb57057f` = `#948` (PR-1: 391 withheld, 18 repaired, 77 relabelled, 70 removed; notes tab filtered) — merged 02:06:28Z.
*(merge times from `gh pr view`, docs-builder-verified)*

No other PR was open when this docs PR was opened; this is the only docs PR (OR-16). **Trunk is live** (5 / 5 cold `/version.json` reads = `9004f753` at 05:41Z, docs-builder-verified; OR-LIVE AFTER-PR3 PASS 4 / 4 at 05:36:20Z, agent-reported). The results and open rows are in `CURRENT_STATE.md`.

### NEXT — CONTROLLER B (after this docs PR merges)
1. **Tell Controller A-16 (session `lazytopper-production-74`) this docs PR is MERGED** — the OR-16 handoff lock passes to A-16, whose docs PR (its PR-2 + OR-LIVE, incl. the Human Eye weak-area live check) prepends on top of this one and demotes this `[CURRENT]`.
2. **ONE final audit request** — `Desktop/diff/audit-request-syllabus-fix-content-final-2026-10-06.md`: each PR with its merge SHA and CI run, the three OR-LIVE results, every controller decision D0–D35 with its reason, the three owner asks.
3. **The single end-of-lane owner message**, which must carry the owner-owed list below (incl. the D32 override window). Then **STOP**.

### NEXT — OWNER
1. **The IN-thin extraction (5 rows)** — `Desktop/diff/b16-in-thin-extraction-list.md`, real PYQ / SQP / NCERT / exemplar / CBE sources only (`[FU-B16-IN-THIN-EXTRACTION]`).
2. **The figures follow-up — approved by you** — NCERT Fig 9.2/9.3, 12.15, 10.5 (`[FU-B16-NOTES-FIGURES]`); pick when it runs.
3. **D32 override window** — two Pythagoras tool-use rows kept IN by the controller under your ruling 1: coordinate-geometry notes example 1 ("by the converse of the Pythagoras theorem ∠P = 90°") and promptD M-TRI-6 ("…find AC and verify Pythagoras theorem"). Say if either should go.
4. **The trig mind-map root title** — still "Introduction to Trigonometry" (not in your retitle) (`[FU-B16-TRIG-MINDMAP-ROOT-TITLE]`).
5. **Verify the Full-subject quick-practice one-chapter finding** — "Start quick practice" from a hub's "Full subject" drew only Real Numbers; UNVERIFIED whether it pre-existed (`[FU-B16-FULLSUBJECT-QP-ONE-CHAPTER]`).
6. **A-16's 7 remaining AMBIGUOUS syllabus items** — √7-type surds, centroid, combinations of figures, the empirical median-mode-mean relation, rancidity, carboxylic-acid nomenclature, the p6 note "Electric Effects of Electric Current" (atmospheric refraction: resolved IN by you) (`[FU-B16-SYLLABUS-AMBIGUOUS-7]`).
7. **Google sign-in** — not attempted by any agent this wave.
8. **Carried from the A-15 close block, restated:** a signed-out free check by hand; delete Railway `GEMINI_TIMEOUT_MS` (safe); rotate the eval key; confirm or overrule the D26 ECF rulings; `[FU-GRADER-2027-PRICE]` due 2026-12-15; `[FU-ADMIN-TELEMETRY-UI]`; **turn Vercel Rolling Releases back on — your call** (until you say so, the rollout check stays cold `/version.json` reads with no `_vcrr`); read `grading.model_fallback` once; pick the next lanes (background grading jobs `[FU-GRADING-JOBS]`; `[FU-B15-FREECHECK-V2]`).

## ★★★ 2026-10-06 — WAVE A-15 CLOSE (GRADER, CONTROLLER A) — GRADER-CORE-1 COMPLETE: PR-3 `#942` + PR-2b `#944` LIVE; HOTFIX-2 `#945` ROLLED BACK by `#946` (docs) — THIS BLOCK SUPERSEDES THE WAVE B-15 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-15, B-14, A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except the two B-15 items this block names as resolved.)*

**TRUNK IS `e2c5bb468415c5309b6a315d637e1cacd1ecbeea`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `e2c5bb46` = `#946` (ROLLBACK of HOTFIX-2; whole tree = `28ae0354`) — merged 2026-10-06T01:12:56Z.
- `b5ff8cdc` = `#945` (HOTFIX-2: 8 questions per chunk, no 45 s kill — reverted) — merged 2026-10-05T23:25:56Z.
- `28ae0354` = `#944` (GRADER-CORE-1 PR-2b: truthful comments, sign-safe quotes, no ECF through fudged steps, scheme half-marks) — merged 22:51:09Z.
- `76447a63` = `#942` (GRADER-CORE-1 PR-3: 80 s deadline, hybrid one-call / chunked, charged per graded question, detection) — merged 22:15:59Z.
- `64ee11c7` = `#943` (docs: wave B-15, incl. A's `#936` / `#937` / `#941`)
*(merge times from `gh pr view`, docs-builder-verified)*

No other PR was open when this docs PR was opened; this is the only docs PR (OR-16). **Trunk is live** (5 / 5 cold `/version.json` reads = `e2c5bb46`; Production and backend deployments `success`, docs-builder-verified). The results and open rows are in `CURRENT_STATE.md`.

### NEXT — CONTROLLER A (after this docs PR merges)
1. **Tell Controller B (wave B-16) this docs PR is MERGED** (OR-16 handoff lock released).
2. **ONE final audit request** — `Desktop/diff/audit-request-grader-core-1-final-2026-10-06.md`: each PR with its merge SHA and CI run (incl. `#945` and its rollback `#946`), the live results, every Chrome action, every controller decision D1–D46 with its reason.
3. **The single end-of-lane owner message**, which must confirm: PR-2 merged on gemini-3.8-flash with the production-key probe passed; `grading.model_fallback` **not readable by the agent** (evidence: `X-Grading-Model: gemini-3.8-flash` on every live grade) + the one-liner; Railway `GEMINI_TIMEOUT_MS` **safe to delete**; eval-key rotation recommended; the numbers (accuracy per target, ₹77.31 per student-month, p50 / p95); the HOTFIX-2 rollback and the background-jobs proposal. Then **STOP**.

### NEXT — OWNER
1. **A signed-out FREE CHECK by hand** (App Check returns 403 to automated browsers).
2. **Delete Railway `GEMINI_TIMEOUT_MS`** — safe now (grading has its own 80 s deadline; detect p95 2.6 s). Optional.
3. **Rotate the eval key** (precaution).
4. **Confirm or overrule the D26 ECF judgement rulings** (`DECISION_LOG.md`).
5. **`[FU-GRADER-2027-PRICE]` — due 2026-12-15** (the 3.8-flash price doubles on 2027-01-01: ₹77.31 → ₹154.62 per student-month at today's mix).
6. **`[FU-ADMIN-TELEMETRY-UI]`** — approved by you for after both grader lanes; both are now closed.
7. **Turn Vercel Rolling Releases back on** — your call (both grader lanes are closed). Until you say so, the rollout check stays 5 cold reads.
8. **Read `grading.model_fallback` once** (the one-liner in `CURRENT_STATE.md`; the agent's in-page read was denied).
9. **Pick the next lanes — the owner's call; this docs PR does not dispatch them.** Proposed for Controller A: **background grading jobs** (`[FU-GRADING-JOBS]`, `Desktop/diff/a15/PROPOSAL_GRADING_JOBS.md`) — the only design that can promise a full board paper with no timeouts. Your stated priority for the next client lane: **`[FU-B15-FREECHECK-V2]`**.
- Resolved from the B-15 block: "delete `GEMINI_TIMEOUT_MS` only after A's PR-3 live check" → safe now; "re-enable Rolling Releases after both grader lanes close" → both closed.

## ★★★ 2026-10-05 — WAVE B-15 (RESULTS, CONTROLLER B) + WAVE A-15's MERGED PRs (GRADER, CONTROLLER A) — SCORECARD-MI-1 + CBQ-ENTRY-1 CLOSED, LIVE; GRADER-CORE-1 PR-1 / PR-2 / HOTFIX-1 LIVE (docs) — THIS BLOCK SUPERSEDES THE WAVE B-14 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-14, A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `834fea7ca5ef451ae94084eacd51ecb836cfc336`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `834fea7c` = `#940` (SCORECARD-MI-1 PR-2: where your marks went in marks, honest states, H1–H11 under the owner-approved gate amendment) — **this wave**; merged 19:40:33Z.
- `07936091` = `#941` (HOTFIX-1: copy check vs stored schemes only, Controller A) — merged 19:13:54Z.
- `9678a259` = `#937` (GRADER-CORE-1 PR-2: one grading core on gemini-3.8-flash, Controller A) — merged 17:06:55Z.
- `4de266dc` = `#939` (CBQ-ENTRY-1-FIX: the chooser on screen on phones) — **this wave**; merged 12:38:58Z.
- `fdfdff11` = `#938` (CBQ-ENTRY-1: the CBQ card, `?cbq=1`, the landing button) — **this wave**; merged 11:32:27Z.
- `dd338130` = `#935` (SCORECARD-MI-1 PR-1: one display module, real question, per-question chapters, re-grades replace) — **this wave**; merged 09:21:21Z.
- `532d3635` = `#936` (GRADER-CORE-1 PR-1: golden eval, Controller A) — merged 08:23:52Z.
- `53fe4d22` = `#934` (docs: wave B-14)
*(merge times from `gh pr view`, docs-builder-verified)*

When this docs PR was opened the only other open PR was Controller A's product PR `#942` (`lane/grader-speed-1`, no `handoff/` file) — **not covered here**. This is the only docs PR open (OR-16; B's docs first). **All seven PRs are LIVE** (B: OR-LIVE-1 PARTIAL 9 / 15, OR-LIVE-CBQ PASS 10 / 10, OR-LIVE-CBQFIX PASS 7 / 7, OR-LIVE-2 PARTIAL 10 / 12 — no rollback; A: live after `#937` and after `#941`, A-reported). The open rows are in `CURRENT_STATE.md`.

### NEXT — CONTROLLER B (after this docs PR merges)
1. **Tell Controller A this docs PR is MERGED** — A's docs PR (`#942` PR-3 + PR-2b, and anything else A merges) prepends on top of this one, merge only; this block is demoted, not deleted.
2. **ONE final audit request** — `Desktop/diff/audit-request-scorecard-mi-1-final-2026-10-05.md` (present on the Desktop when this PR was written): each PR with its merge SHA and CI run; the owner's gate-condition table with the verbatim approval; the live results; every Chrome action from the log; every controller decision with its reason.
3. **The single end-of-lane owner message** with screenshots (390 + 1440) of every changed surface — **the CBQ screenshots are the owner's approval of CBQ-ENTRY-1**. Then **STOP**.

### NEXT — OWNER
1. **Rule on practice-card retries:** latest wins (shipped) vs a later retry counted separately → `[FU-B15-PRACTICE-CARD-RETRY-SEMANTICS]`.
2. **Optional:** one Tutor message on your account (not done: the break modal would not dismiss in a hidden window; the throwaway check passed).
3. **Disk:** ~3.8 GB free on C: (3.5 GB when this docs PR was written); ~210 GB is used by something other than `node_modules` (possibly WSL / Docker disk images or OneDrive). Needed for the rest of both waves.
4. **Re-enable Vercel Rolling Releases after both grader lanes close** (you said you will; until then the rollout check is 5 cold reads).
5. **From Controller A (A-reported):** a signed-out FREE CHECK live verification (App Check returns 403 to automated browsers); delete Railway `GEMINI_TIMEOUT_MS` (stopgap) — ONLY after A's PR-3 merges and its live check passes (A will confirm); rotate the eval key after the lane (precaution; details in A's close-out); confirm or overrule A's ECF judgement rulings (D26, `DECISION_LOG.md`); note (inference): production grading likely failed for students from 07:30:26Z until your top-up (time unknown) → `[FU-EVAL-KEY-WAS-PROD-KEY]`; one accidental download left in your Downloads folder (A's own result PDF); **`[FU-GRADER-2027-PRICE]` is due 2026-12-15.**
6. **Optional questions from the owner-paper comparison** (`OPEN_QUESTIONS_AND_FOLLOWUPS.md`, wave B-15): P02 Q27(iii) "missing reason" — exam technique or its own line; the Applications-of-Trigonometry alias; the legacy morning P01 record.
7. **Audit (non-blocking):** the controller decisions in `DECISION_LOG.md` (2026-10-05, wave B-15), incl. the partial PR-1 merge, the transitional Tutor-opener state, R1–R3, the CBQ fix as a second PR and latest-wins on the practice card.
8. **Pick the next wave — the owner's call; this docs PR does not invent a lane.** On the table: the B-15 open FUs (none dispatched), notably the three late OR-LIVE-2 FUs on the re-opened paper (B-lane, next wave) and `[FU-B15-DUP-QNUMBER-TOPIC-MAP]` (after A's PR-3).
- Owner AI-graded checks used on your account: **B 2 of 3** (P01 + P02 after `#940`); **A 1 of 3** (2 reserved for after A's PR-3).

### Carried — still owed
1. **UPLOAD-2 (B-12) acceptance (4 checks) and UPLOAD-2-FIX-1 (B-13) Android 3-page camera flow.**
2. **The WAVE B-14 owner items** (the block below), then the WAVE A-13 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-15 beyond `#935`, `#938`, `#939`, `#940`. Controller A's `#942` (PR-3 + PR-2b) is in flight and is A's to record.
- **★ Every mistake label, group and state comes from `lib/mistakeDisplay.ts`** (owner taxonomy and wording; "Not attempted" its own state; old records never converted). G4 fails CI on a local label map; its HELD list stays EMPTY.
- **★ "Where your marks went" is in marks only from versioned v2 marks; anything else keeps counts with their unit.** Nothing invented (G3).
- **★ Re-grade replaces:** identity = student + surface + submission + question (+ answer where retries are allowed), never the score; latest wins.
- **★ A not-graded answer is never a 0:** couldNotRead / answerMismatch / an unread pick / `notGraded` are out of the score ("X of Y graded"), no MI entry, no attempt; the mismatch sentence is the owner's, verbatim.
- **★ A CI ops gate changes only under the owner's four conditions** (cite the ruling; a mutation-proven replacement pin; per-file lifts only; nothing report-only or skipped; the count never goes down). A controller cannot grant it.
- **★ A `position: fixed` overlay under the mobile shell is portalled to `document.body`; screenshot captures run with real motion.**
- **★ Rollout check while Rolling Releases are OFF: 5 consecutive cold reads of `/version.json` = the merge SHA.** The 15-minute no-status rule still stands.
- **★ (A) The golden exam gates every PR at zero AI calls; its floor only rises. Validate a key only by a live call.**

## ★★★ 2026-10-04 — WAVE B-14 (LOW-END, CONTROLLER B) — LOW-END-1 + AUTHGATE-FIX-1 CLOSED, LIVE (docs) — THIS BLOCK SUPERSEDES THE WAVE A-13 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-13, B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `d0c522ba3ec726e521eda5a36397ab08bf7a614c`** when this docs PR was cut (`git ls-remote origin base/approved-thru-437`):
- `d0c522ba` = `#933` (docs: wave A-13, Controller A) — merged 18:55:34Z.
- `1165dacf` = `#932` (AUTHGATE-FIX-1: tighten entitlement checks on paid AI endpoints) — **this wave**; merged 18:20:41Z.
- `d4bbea23` = `#931` (CT-KATEX-2) — **this wave**; merged 17:40:09Z.
- `b2b29119` = `#930` (SEO-5 PR-4, Controller A).
- `c9621114` = `#929` (UPLOAD-RESILIENCE-1 / LOW-END-1 PR-2) — **this wave**; merged 15:46:43Z.
- `9651232b` = `#928` (SEO-5 PR-3, Controller A).
- `b97f119f` = `#926` (LOW-END-LOAD-1 / LOW-END-1 PR-1) — **this wave**; merged 13:35:08Z.
- `965d1025` = `#927`, `b6feaf32` = `#925` (Controller A); `a2287b83` = `#924` (docs: wave B-13)
*(merge times from `gh pr view`, docs-builder-verified)*

When this docs PR was opened no other PR was open (`gh pr list --state open` → empty). This is the only docs PR open (OR-16; A's `#933` merged first). **All four B-14 PRs are LIVE** (OR-LIVE-1 / -2 / -3, each PARTIAL with no rollback; the open rows are in `CURRENT_STATE.md`) *(agent-reported)*.

### NEXT — CONTROLLER (after this docs PR merges)
1. **The single end-of-lane owner message** (the owner-owed list below) and **one final audit request** — `Desktop/diff/audit-request-low-end-1-final-2026-10-05.md` (present on the Desktop when this PR was written), which also holds the full AUTHGATE security detail (never the public repo). **Then STOP.**
2. **Keep the 24 h auth watch until 2026-10-05 18:20Z** with the owner: a rise in sign-in-again refusals (401) for real signed-in students → roll back `#932` first, then report.

### NEXT — OWNER
1. **Google sign-in on Android** (L5). Desktop Chrome Google sign-in PASSED on `b97f119f`.
2. **The delegated A-13 check:** a cold prerendered `/pricing` → Log in → Google on `1165dacf` reached the Google popup; pick `chetan.anand.1503@gmail.com` (or close the popup).
3. **A signed-out free check in a real, fresh browser** (App Check refuses automation; your Chrome already used its free check).
4. **GA4 Realtime shows page views, and Google Ads `sign_up` still records** (L2).
5. **Firebase console (platform action):** a Firestore TTL policy on collection group `attempts`, field `expiresAt` → `[FU-IDEMPOTENCY-TTL-POLICY]`.
6. **Firebase console:** confirm your account still exists with the same uid; say whether you logged out between 15:02Z and 17:11Z on 4 Oct (session loss unexplained; no product defect reproduced).
7. **24 h AUTH WATCH until 2026-10-05 18:20Z** (admin token telemetry or Railway logs). A spike in 401s for real signed-in students → roll back first.
8. **Audit (non-blocking):** the controller decisions PENDING OWNER AUDIT in `DECISION_LOG.md` (2026-10-04, wave B-14).
9. **Pick the next wave — the owner's call; this docs PR does not invent a lane.** On the table: the 18 new open FUs (none dispatched), notably `[FU-LOWEND-FONT-CACHE]` (needs `vercel.json`) and `[FU-LOWEND-L3-5SIGNAL]`.
- Owner AI-graded checks used on your account this lane: **1 of 3**.

### Carried — still owed
1. **UPLOAD-2 (B-12) acceptance (4 checks) and UPLOAD-2-FIX-1 (B-13) Android 3-page camera flow.**
2. **The WAVE A-13 owner items** (the block below), then the WAVE B-13 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-14 beyond `#926`, `#929`, `#931`, `#932`.
- **★ A new heading uses Fraunces 700, never Space Grotesk; no Google Fonts request.**
- **★ KaTeX:** eager only on pages with maths on their first screen; Check & Improve via `prefetchKatexWhenIdle()`; Chapter Test on first interaction, awaited on Start; PDF export awaits. No module-load prefetch.
- **★ A new grading call goes through the grading transport** (one `Idempotency-Key` per call, timeout, retries, stages); the free check is never auto-retried.
- **★ A new uid-keyed Firestore store needs a `STUDENT_DATA_MAP` entry** (erasure / export).
- **★ PUBLIC REPO:** a security fix is described in neutral words only — PR text, commits, code comments, handoff. Details go in the private audit request.
- **★ Timing runs on AC, host quiet, one measurer at a time** (CPU throttling is host-relative); record the power state.

## ★★★ 2026-10-04 — WAVE A-13 (SEO, CONTROLLER A) — SEO-5 CLOSED, LIVE (docs) — THIS BLOCK SUPERSEDES THE WAVE B-13 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-13, B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `d4bbea23b0ee5734b5f2c98602d1495f6cebfe58`**, measured 2026-10-04 (`git ls-remote origin base/approved-thru-437`):
- `d4bbea23` = `#931` (CT-KATEX-2, Controller B) — merged 17:40:09Z.
- `b2b29119` = `#930` (SEO-5 PR-4: guide links + subscripts) — **this wave**; merged 17:19:38Z.
- `c9621114` = `#929` (UPLOAD-RESILIENCE-1 / LOW-END-1 PR-2, Controller B).
- `9651232b` = `#928` (SEO-5 PR-3: `/check-your-answer`) — **this wave**; merged 15:09:06Z.
- `b97f119f` = `#926` (LOW-END-1 PR-1, Controller B).
- `965d1025` = `#927` (SEO-5 PR-2: device prerender, first paint) — **this wave**; merged 09:23:41Z.
- `b6feaf32` = `#925` (SEO-5 PR-1: weekly index report) — **this wave**; merged 08:07:23Z.
- `a2287b83` = `#924` (docs: wave B-13)
*(merge times from `gh pr view`, docs-builder-verified)*

`#926` (`b97f119f`), `#929` (`c9621114`) and `#931` (`d4bbea23`) merged in parallel — Controller B wave B-14; its handoff follows in B's docs PR, which prepends on top of this one.

When this docs PR was opened the only other open PR was `#932` (Controller B's product PR, `lane/authgate-fix-1`, no `handoff/` file). This is the only docs PR open (OR-16). **All four SEO-5 PRs are LIVE** (OR-LIVE-1..4 PASS; OR-LIVE-4 measured on `b2b29119` and again on `d4bbea23`) *(agent-reported)*.

### NEXT — CONTROLLER (after this docs PR merges)
1. **Tell Controller B this docs PR is MERGED.** B's docs PR (wave B-14) prepends on top of this one — merge only; this `[CURRENT]` is demoted, not deleted.
2. **Write ONE final audit request** `Desktop/diff/audit-request-seo-5-final-<date>.md`: each PR with its merge SHA and CI run; the live results; the guide's example table (paper · question · official marks · source link); every Chrome action from the log (0); every standing-ruling decision with its reason. **Then STOP** (owner's final message).

### NEXT — OWNER
1. **Request indexing for `https://www.lazytopper.com/check-your-answer` in Search Console, and add it to Bing Webmaster Tools.**
2. **Choose which of the 61 unindexed URLs to request first** (Search Console caps manual requests per day; the builder suggests `/pricing`, `/exam-trends`, `/cbse/class-10`, the HPQ pages, then notes) → `[FU-SEO5-INDEX-BACKLOG-61]`. The weekly report (Mondays 06:00 IST) shows the progress.
3. **Google sign-in on Android.** The desktop production Google sign-in check belongs to Controller B (owner delegation); B's evidence so far is B-reported (signed in on live `b97f119f` from `/login`, not yet from a cold prerendered entry).
4. **OPTIONAL:** the Railway log line for the server-side erase of `seo5.acceptance+1791107226223@example.com` (~09:53–09:55Z). The erasure is already proven by the failed sign-in → `[FU-SEO5-ORLIVE2-ERASE-SERVER-CONFIRM]`.
5. **Audit (non-blocking):** the controller decisions PENDING OWNER AUDIT — PR-2 D3 (route region only), D-ORLIVE2, D-ORLIVE2-AC, D-REANCHOR (`DECISION_LOG.md`, 2026-10-04, wave A-13).
6. **Pick the next wave — the owner's call; this docs PR does not invent a lane.** On the table: the 17 open SEO-5 FUs (none dispatched), notably `[FU-SEO5-PR2-3G-LCP-LATER]`.

### Carried — still owed
1. **The WAVE B-13 owner items** (the block below), then the WAVE B-12 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave A-13 beyond `#925`, `#927`, `#928`, `#930`.
- **★ STANDING METHOD CHANGE (owner, 4 Oct): a rollout check uses `/version.json` + forced buckets (`_vcrr_<id>=<dpl>|0.51 / 0.75 / 0.9 / 0.99`), plus 5 cold reads and no `_vcrr` cookie — NOT Vercel's commit status.** The status stayed `pending` after every 100% rollout this wave. Still in force: if NO Vercel status appears within 15 minutes of a trunk merge, ask the owner to redeploy.
- **★ A new advertised page** needs its `ROUTE_CHUNK_MODULES` entry (`writeStaticHeads.ts`) and its prerendered files from the PR's own capture artifact at both widths (390 + `__desktop/` 1280); the build fails loudly otherwise.
- **★ A guide or content page that quotes marks:** every mark matches a published CBSE / NCERT marking-scheme PDF; cite the document's real title without "official"; never claim LazyTopper uses CBSE's marking scheme.
- **★ Reconcile a PR's files with `gh api --paginate repos/<o>/<r>/pulls/<n>/files`**, never `gh pr view --json files` (truncates at 100) → `[FU-GH-FILES-TRUNCATION]`.

## ★★★ 2026-10-04 — WAVE B-13 (UPLOAD, CONTROLLER B) — UPLOAD-2-FIX-1 MERGED, NOT YET LIVE (docs) — THIS BLOCK SUPERSEDES THE WAVE B-12 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-12, A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `c29c81cb6051edfd8ca294da253da83ae2f44e55`**, measured 2026-10-04 (`git ls-remote origin base/approved-thru-437`):
- `c29c81cb` = `#923` (UPLOAD-2-FIX-1: on a phone, "Take photo" opens the camera on every grading upload and on "Add another page") — **this wave**; merged 2026-10-04T03:48:13Z. ⚠ **MERGED BUT NOT LIVE:** Vercel never built `c29c81cb`; production served `b59a7673` when this was written *(controller-verified + docs-builder-verified: the GitHub statuses for `c29c81cb` show only Railway)*.
- `b59a7673` = `#922` (docs: wave B-12)

When this docs PR was opened no other PR was open (`gh pr list --state open` empty). This is the only docs PR open (OR-16). **This docs merge is expected to trigger the Vercel production build that carries `#923`; OR-LIVE follows it.**

### NEXT — CONTROLLER (after this docs PR merges)
1. **Watch for the Vercel build of the new trunk SHA** (GitHub statuses / deployments for the docs merge commit, and `https://www.lazytopper.com/version.json` cold). When it reaches 100% → OR-LIVE (the A-12 rollout gate: no `_vcrr` cookie AND forced buckets 0.51–0.99; then the live attribute dump at 390 touch / 1440 with the builder's `live.mjs`). Roll back first on any regression.
2. **If Vercel skips this merge too → OWNER DECISION:** redeploy trunk from the Vercel dashboard. The controller does not redeploy out of band.

### NEXT — OWNER
1. **OWNER ACCEPTANCE OWED for UPLOAD-2-FIX-1 (not blocking; only once `#923` is live). Roll back first on any failure:** Android, Check & Improve → photo → crop → **"Take photo" opens the camera** → second page → **"Take photo"** → third page → check → all three graded. → `[FU-UPLOAD-2-FIX-1-OWNER-ACCEPT]`.
2. **Still owed from wave B-12 (UPLOAD-2), not blocking. Roll back first on any failure:**
   1. Android phone, Check & Improve: photo → crop → rotate → check → the grader reads it.
   2. The same once in Practice "Check my answer".
   3. One 3-page answer on Check & Improve → graded across all three pages.
   4. Desktop Check & Improve → QR → 3 pages on the phone → desktop grades all three.
   - Plus a live drive of Worksheet, Chapter Test, Full Mock and Quick Practice collect mode; iPhone Safari and real touch; the collect-mode audit.
3. **Audit the controller's OR-AUTO decision** to use this docs merge as the Vercel trigger instead of an out-of-band redeploy — `DECISION_LOG.md`, 2026-10-04, wave B-13, PENDING OWNER AUDIT.
4. **Optional:** relabel "Choose from gallery" → "Choose from gallery or files" on PDF-accepting hosts (`[FU-PICKER-LABEL-PDF]`).
5. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table: the four new FUs (none dispatched) and the B-12 FUs.

### Carried — still owed
1. **The WAVE B-12 owner items** (above), then the WAVE A-12 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-13 beyond `#923`. OR-LIVE is pending the Vercel build. The final audit request goes to the cofounder after OR-LIVE.
- **★ `multiple` takes the camera away on Android.** A new photo upload on a phone uses `PhotoSourceButtons` + `useCoarsePointer` from `components/upload/PageTray.tsx`: "Take photo" is its own input (`image/*`, `capture="environment"`, never `multiple`); "Choose from gallery" opens the host's input. Never set `capture` on a `multiple` input and call it the camera path.

## ★★★ 2026-10-04 — WAVE B-12 (UPLOAD, CONTROLLER B) — UPLOAD-2 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-12 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-12, B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `633f77dc4e0d0b9de65bb04d43fce33788b5d378`**, measured 2026-10-04 (`git ls-remote origin base/approved-thru-437`):
- `633f77dc` = `#921` (docs: wave A-12, Controller A)
- `2492bb67` = `#920` (UPLOAD-2: phone photos cropped, rotated and compressed before the guard; several pages as one PDF on every grading upload) — **this wave**; merged 2026-10-03T22:32:34Z; OR-LIVE PASS on the agent-reachable paths, no rollback *(builder-reported)*
- `db4862a2` = `#919`, `5f168207` = `#917` (ROOT-URL-1, Controller A)

When this docs PR was opened no other PR was open (`gh pr list --state open` empty). This is the only docs PR open (OR-16).

### NEXT — OWNER
1. **OWNER ACCEPTANCE OWED for UPLOAD-2 (not blocking). Roll back first on any failure** (Vercel instant rollback of `#920`):
   1. Android phone, Check & Improve: photo → crop → rotate → check → the grader reads it.
   2. The same once in Practice "Check my answer".
   3. One 3-page answer on Check & Improve → graded across all three pages.
   4. Desktop Check & Improve → QR → 3 pages on the phone → desktop grades all three.
2. **Also owner-owed (builder report):** a live drive of Worksheet, Chapter Test, Full Mock and Quick Practice collect mode on production (the agent covered them with vitest + harness screenshots only); iPhone Safari and real touch (the agent used emulated touch). Roll back first on any failure.
3. **Audit the controller's OR-AUTO decision** to withhold multi-page in Quick Practice collect mode (shared 8 MB batch body; the server was forbidden in the lane) — `DECISION_LOG.md`, 2026-10-04, wave B-12, PENDING OWNER AUDIT.
4. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table: the eight new FUs (none dispatched); `[FU-UPLOAD-COLLECT-MULTIPAGE]` + `[FU-UPLOAD-BATCH-BODY-BUDGET]` need a server change.

### Carried — still owed
1. **The WAVE A-12 owner items** (audit D1–D5 and D7; the post-move link updates; GA4 Realtime; `[FU-ADS-CONVERSION-ON-PRICING-VIEW]`), then the WAVE B-11 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-12 beyond `#920`. The final audit request goes to the cofounder after this docs PR merges.
- **★ Compress before the guard.** A new upload surface takes `usePageTray({ check: (file) => checkUploadFile(file, …) })` from `components/upload/PageTray.tsx`; `preparePhoto` runs before the guard, never after. Do not add a raw `file.size` wall.
- **★ jspdf stays lazy.** It is reached only through `import("jspdf")` in `assemblePagesPdf.ts`; a static import would put 385.95 kB on every upload page.

## ★★★ 2026-10-04 — WAVE A-12 (ROUTING + SEO, CONTROLLER A) — ROOT-URL-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-11 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-11, A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `2492bb6782a677b513858014efe71f7e5b894f26`**, measured 2026-10-04 (`git ls-remote origin base/approved-thru-437`):
- #920 UPLOAD-2 (`2492bb67`) merged in parallel — Controller B wave B-12; its handoff follows in B's docs PR.
- `db4862a2` = `#919` (ROOT-URL-1 PR-2, SEO-4: the shell says `noindex` in the file; notes heads name their NCERT chapter) — **this wave**; rolling release 100 % at 22:21:05Z 2026-10-03 UTC, OR-LIVE **121 / 121 PASS**
- `5f168207` = `#917` (ROOT-URL-1 PR-1: the app at the domain root; every old `/app/…` one 308) — **this wave**; rolling release 100 % at 21:12:30Z 2026-10-03 UTC, OR-LIVE **115 / 115 PASS**
- `ff68e34f` = `#918` (docs: wave B-11)

When this docs PR was opened no other PR was open (`gh pr list --state open` empty). This is the only docs PR open (OR-16). Controller B's wave B-12 docs PR follows this one.

### NEXT — OWNER
1. **Audit the controller's OR-AUTO decisions D1, D2, D3, D4, D5 and D7** (reasons in `DECISION_LOG.md`, 2026-10-04, wave A-12; all PENDING OWNER AUDIT). D7: accept the two shortened notes descriptions or supply wording.
2. **The post-move owner steps (spec §3), safe since 21:12:30Z 2026-10-03 UTC (02:42:30 IST, 4 Oct):** update Google Ads final URLs and sitelinks; update the YouTube, LinkedIn, Instagram and ManyChat links; tell the Razorpay consultant the date. The old `/app/…` links keep working through one 308, so this is hygiene, not an outage.
3. **View GA4 Realtime** and confirm root paths (the agent proved GA4 `dl` from the network log only).
4. **Decide `[FU-ADS-CONVERSION-ON-PRICING-VIEW]`** (owner flag): an `ads_conversion_Begin_checkout_1` event fires on a plain `/pricing` view and may inflate Ads conversion counts.
5. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table: the eight new FUs (none dispatched).
- ✅ **Done — Google sign-in at the root** (owner-verified 4 Oct: lands in the app, sign-out works). Not owed.

### Carried — still owed
1. **The WAVE B-11 owner items** (ratify NO-ROLLBACK on its PARTIAL; approve `[FU-CLEANUP2-TRIANGLES-BARREL]`; note the `cbseDates.ts` scope call; the signed-in `/onboarding`, sign-up / login and Practice checks — the paths are now at the root, e.g. `/onboarding`), then the WAVE A-11 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave A-12 beyond `#917` and `#919`. The final audit request goes to the cofounder after this docs PR merges.
- **★ DOCTRINE NOW ENFORCED BY CI — no `/app` literal.** The app's base is `/`; `noAppPrefix.guard.test.ts` prints `NO_APP_PREFIX: files=… hits=0` and fails on any URL-shaped `/app/` literal outside the allowlisted redirect rules. Derive URLs from `import.meta.env.BASE_URL`.
- **★ The shell's `noindex` lives in the file.** `shellNoindex.guard.test.ts` (`SHELL_NOINDEX`, `SITEMAP_INDEX: paths=62 files=123`) pins the shell `noindex` and every sitemap page `index`. A Vercel header rule on `/__shell.html` does not reach rewritten routes.
- **★ OR-LIVE rollout method.** 100 % = no `_vcrr` cookie on cold responses AND forced buckets 0.51 / 0.75 / 0.9 / 0.99 on the expected SHA; cold `version.json` reads alone are bucket-blind (`[FU-ORLIVE-ROLLING-RELEASE-BUCKET-BLIND]`).

## ★★★ 2026-10-04 — WAVE B-11 (CLEANUP, CONTROLLER B) — CLEANUP-2 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-11 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-11, B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `e36c9c1df6699ee771f8d6dae8b2c34fc6bbe935`**, measured 2026-10-04 (`git ls-remote origin base/approved-thru-437`):
- `e36c9c1d` = `#916` (CLEANUP-2: Onboarding retired, the last 13 orphan files + `cbseDates.ts` deleted, Practice loads the strategy resolver only behind its flag) — **this wave**; rollout 10 / 10 samples, OR-LIVE **PARTIAL**, no rollback (see `CURRENT_STATE.md`)
- `046c3238` = `#915` (docs: wave A-11)

When this docs PR was opened the only other open PR was Controller A's product PR `#917` (`lane/root-url-1`, ROOT-URL-1), which touches no `handoff/**` file. This is the only docs PR open (OR-16).

### NEXT — OWNER
1. **Decide the three owner items of `#916`:**
   - **Ratify or overrule NO-ROLLBACK on OR-LIVE PARTIAL.** The trig pack1 chunk is gone (−13.5 KB / Practice visit, same text); `triangles.pack1` is still requested through a pre-existing path `#916` did not touch. The spec's letter was "roll back first on any mismatch".
   - **Approve `[FU-CLEANUP2-TRIANGLES-BARREL]` as a follow-up lane** (one import line in `components/practice/practiceQuestionBuilder.ts`, outside CLEANUP-2 §1).
   - **Note the builder-scope deletion of `config/cbseDates.ts`** and its tests (not named by the spec; not independently verified by the controller).
2. **Run the OWNER LIVE VERIFICATIONS OWED for `#916`** (the automation was signed out): `/app/onboarding` signed in → Home on desktop, `/browse` on mobile; signed-in sign-up and login completion; signed-in Practice (no `trigonometry.pack1` in DevTools Network).
3. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table: the five new FUs (none dispatched), notably `[FU-CLEANUP2-TRIANGLES-BARREL]`; `[FU-ONBOARDING-ROOT-LIVE]` falls due when ROOT-URL-1 lands.

### Carried — still owed
1. **The WAVE A-11 owner items** (one real free check in a normal browser; signed-in `/app/me` with no bank chunk; PDF export on click; Tutor demo / Exam Simulation signed in), then the WAVE B-10 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-11 beyond `#916`. The final audit request goes to the cofounder after this docs PR merges.
- **★ DOCTRINE NOW ENFORCED BY CI — no orphan file, with an EMPTY allow-list.** `noOrphans.guard.test.ts` prints `NO_ORPHANS: files=285 orphans=0` with `ALLOWED_ORPHANS = {}`. A new file must be imported by something live in the same PR; deleting a file's last importer means deleting the file too (as `#916` had to with `cbseDates.ts`).
- **★ A flag-off feature stays out of the static graph.** Practice reaches `questionTypeFirstResolver` only by `import()` behind `QTYPE_FIRST_TRIG` (`PracticePage.strategyLazy.test.tsx`). Before claiming a chunk is gone, check EVERY static edge to it — `#916`'s spec missed the `contentStrategy/triangles` barrel in `practiceQuestionBuilder.ts:18`.

## ★★★ 2026-10-03 — WAVE A-11 (BANK + PERF, CONTROLLER A) — BANK-SPLIT-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-10 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-10, B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `86451e1ab906fd1e92cf93835f63ff317f695490`**, measured 2026-10-03 (`git ls-remote origin base/approved-thru-437`):
- `86451e1a` = `#914` (BANK-SPLIT-1 PR-2: per-chapter bank loading, exact-slug topics, Check & Improve trims) — **this wave**; rollout 23 / 23 samples, OR-LIVE measured criteria MATCH (see `CURRENT_STATE.md`)
- `0adbf44b` = `#913` (docs: wave B-10)
- `ffc586c0` = `#911` (BANK-SPLIT-1 PR-1: 30 true-duplicate rows withheld; no set repeats a question) — **this wave**; rollout 23 / 23 samples, OR-LIVE MATCH

No other PR was open when this docs PR was opened (`gh pr list --state open` → empty). This is the only docs PR open (OR-16).

### NEXT — OWNER
1. **Run the OWNER LIVE VERIFICATIONS OWED for `#914`** (the automated OR-LIVE could not establish them):
   - **One real free check in a normal browser on www** (`/app/check-improve`, signed out) reaches a graded result. The automated browser got Google App Check 403 "App attestation failed" (headless and headed); the control (App Check warmed the old way, 15 s lead, same 403; `freeCheckClient.ts` unchanged) says environmental, but it is not a full control. If a real browser is also refused, `#914`'s T1 change (warm-up on first intent) is the first suspect — see `[FU-APPCHECK-NO-LEAD-TIME]`.
   - **Signed-in `/app/me` loads no bank chunk** (DevTools Network).
   - **PDF export loads on click** after a graded Check & Improve result.
   - **Tutor demo question and Exam Simulation generation** work while signed in.
2. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table: the nine new FUs (none dispatched), notably `[FU-ENTRY-FIRESTORE-LAZY]` (deferred by the spec; touches auth, so a separate lane), `[FU-IDINDEX-ON-CT-FM]` and `[FU-PRACTICE-STATIC-PACK-EDGE]` (further weight on CT / FM / Practice), and `[FU-BANK-CONSUMER-ORPHANS-FOR-CONTROLLER-A]` (still open). TOPIC-FIX-1 stays deferred by the owner.

### Carried — still owed
1. **The WAVE B-10 owner items** (the signed-in live checks of `#910` and `#912`), then the WAVE B-9 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave A-11 beyond the scout, `#911` and `#914`. The final audit request goes to the cofounder after this docs PR merges.
- **★ DOCTRINE NOW ENFORCED BY CI — no question repeats inside a set.** `src/config/noRepeatInSet.guard.test.ts` runs the real builders on seeded sets (`NO_REPEAT: sets=4624 repeats=0`). Set identity is `questionKey` (N1 stem + N1 sorted options, `src/utils/questionKey.ts`); a new set builder must use it, never an id or a stem prefix.
- **★ DOCTRINE NOW ENFORCED BY CI — read bank rows only after the route's await.** Practice, Chapter Test and Full Mock reach the bank only through `ensureBankChapters` / `useBankChapters` (`bankReach.guard.test.ts`, L7); a sync read of an unloaded chapter throws `BankChapterNotLoadedError`. Show the page's existing loading treatment during the load — never a "0 available" count or a gated card. Chapter modules are generated (`gen:bank-chapters`, `bankChapters.guard.test.ts`); do not hand-edit them.
- **Topic matching is exact slug.** Do not reintroduce substring matching (`circles` ≠ `areas-related-to-circles`).
- **A spec for a second PR must not pin lines the first PR rewrites** (`[FU-SPEC-LEDGER-PINS-PRIOR-PR-LINES]`): PR-2's attempt 1 stopped at §0c for exactly that.

## ★★★ 2026-10-03 — WAVE B-10 (CLEANUP + FRICTION, CONTROLLER B) — FRICTION-FIX-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-9 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-9, A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged — except the WAVE A-10 item "audit the overlay-gate narrowing", which the owner APPROVED on 2026-10-03.)*

**TRUNK IS `ffc586c093d55f5933e029952b63bf3e65faf57a`**, measured 2026-10-03 (`git ls-remote origin base/approved-thru-437`):
- `ffc586c0` = `#911` (Controller A, wave A-11: "feat(bank): BANK-SPLIT-1 PR-1 - withhold 30 true duplicate rows; no set repeats a question") — *recorded by Controller B from PR metadata; Controller A's close-out is authoritative*
- `8ff2203e` = `#912` (FRICTION-FIX-1 PR-2: Onboarding without the retired plan, honest mock limits, a Basic exit, See plans links, path PII, CI vitest runs past a broken Build) — **this wave**; Vercel COMPLETE at 100% 14:46:46Z (20:16:46 IST), Railway `6828817116` (see `CURRENT_STATE.md`)
- `94f3d4eb` = `#910` (FRICTION-FIX-1 PR-1: retired orphan code deleted behind a no-orphans guard; the dead mentor server modules dropped) — **this wave**; Vercel COMPLETE at 100% 13:37:36Z (19:07:36 IST), Railway `6828079890`
- `ad22089e` = `#909` (docs: wave B-9)

When this docs PR was written, only `#911` (Controller A, BANK-SPLIT-1 PR-1, a product PR touching no `handoff/**` file) was open; it merged as `ffc586c0` before this PR opened, and this PR merged that trunk into its branch. This is the only docs PR open (OR-16).

### NEXT — OWNER
1. **Run the OWNER-OWED signed-in live checks** of both PRs (the list is in `CURRENT_STATE.md` → WAVE B-10 → ★ Owner items). Most exposed: signed-in Home `/app/` after `#910`'s deletions, a tutor round-trip, and — after `#912` — `/app/onboarding` signed in, "Keep using Basic" in a locked feature's modal, the C&I confirmation surviving a reload, and GA4 Realtime with in-app navigation AND a reload (a raw uid on `user_engagement` after the reload is the known LOW `[FU-INDEXHTML-PATH-PII-VERCEL-BEFORESEND]`, not a regression).
2. **Pick the next wave — it is the owner's call; this docs PR does not invent a lane.** On the table:
   - **TOPIC-FIX-1 — deferred by the owner** to a later session together with the grader anomalies.
   - The thirteen new FUs (none dispatched; bodies in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`), notably `[FU-BANK-CONSUMER-ORPHANS-FOR-CONTROLLER-A]` (Controller A's scope, with BANK-SPLIT-1), `[FU-SERVER-PROMPT-MODULES-NOW-UNREQUIRED]` + `[FU-NO-ORPHANS-GUARD-SCOPE]` (a server-side orphan walk), `[FU-LEGACY-OPS-GATES-RED-AT-TRUNK]`, and the LOW `[FU-INDEXHTML-PATH-PII-VERCEL-BEFORESEND]`.

### Carried — still owed
1. **The WAVE B-9 owner items** (none new there), then the WAVE A-9 and B-8 owner items and everything they carry. The WAVE A-10 owner item is DONE (approved 2026-10-03; see `DECISION_LOG.md`).

### NEXT — LANES
- None dispatched by wave B-10 beyond `#910` and `#912`. Controller A's `#911` (BANK-SPLIT-1 PR-1) merged as `ffc586c0`; Controller A's close-out is authoritative for it.
- **★ DOCTRINE NOW ENFORCED BY CI — the no-orphans guard.** `lazytopper/src/config/noOrphans.guard.test.ts` runs in the vitest step of every PR (`NO_ORPHANS: files=<n> orphans=13` at trunk). A file nothing live imports turns it RED, naming the file. A new module must be imported from a live root in the same PR; an `ALLOWED_ORPHANS` entry needs a one-line reason. The walker follows `require(path.join(__dirname, …))` from `server/**` — a walker that does not is how the cofounder audit nearly deleted 5 boot-loaded files. It binds Controller A's PRs too (R7).
- **Quality Gate now runs the tests when Build fails** (C1): a red Build no longer hides a red guard in the same PR; the job still fails.
- **The planner is retired and its code is gone.** Do not re-introduce "study plan" copy; Onboarding is pinned against it (`Onboarding.friction.test.tsx`).
- **Mock limits live in one import-free module**, `src/config/mockViewLimits.ts`. Never import them from `MockViewGate` (the cycle renders "undefined"; `BasicFreeList.mockLimits.test.tsx` pins it).

## ★★★ 2026-10-03 — WAVE B-9 (SEO, CONTROLLER B) — SEO-3 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-10 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-10, A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `3cf75853349dd895eb9ca28d1fe680d30a1b33ed`**, measured 2026-10-03 (`git ls-remote origin base/approved-thru-437`):
- `3cf75853` = `#906` (SEO-3: the two Predicted Questions pages indexed and advertised; notes titles name board questions; `llms.txt` pinned both ways) — **this wave**; LIVE since 11:57:40 IST, Railway deployment `6824101624` (see `CURRENT_STATE.md`)
- `c64f471e` = `#908` (docs: wave A-10)

No other PR was open when this docs PR was opened (`gh pr list --state open` → `[]`).

### NEXT — OWNER
- **None new from wave B-9.** The one open call (the HPQ description length) was ruled by the owner (D2) before merge.

### Carried — still owed
1. **The WAVE A-10 owner item** (audit the `sessionRecords.ts` overlay-gate narrowing), then the WAVE A-9 and B-8 owner items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-9 beyond `#906`. One new FU, not dispatched: `[FU-QG-BUILD-MASKS-VITEST]` (owner: worth fixing later).
- **The `llms.txt` pin now runs both ways.** A page added to the sitemap but not to `llms.txt` turns `llmsTxt.guard.test.ts` arm (e) red; a URL added to `llms.txt` but not to the sitemap turns arm (b) red. This supersedes the one-way note in the WAVE A-9 block below.
- A new advertised page needs its prerendered fragment in the same PR: until the capture artifact is committed, Quality Gate's Build fails and its vitest steps are skipped (see `[FU-QG-BUILD-MASKS-VITEST]`).

## ★★★ 2026-10-03 — WAVE A-10 (PERF + PREDICTED QUESTIONS, CONTROLLER A) — BANK-LEAN-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-9 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-9, B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `4f51da9f6c7e73266922186d05aea6835d334a6d`**, measured 2026-10-03 (`git ls-remote origin base/approved-thru-437`):
- `4f51da9f` = `#907` (BANK-LEAN-1: five non-question pages stop loading the question bank on first load; Predicted Questions fixes) — **this wave**; LIVE on www since 05:07:30Z, 20/20 paced samples by 05:12:24Z (see `CURRENT_STATE.md`)
- `d96c18c9` = `#905` (docs: wave A-9)

Open when this docs PR was opened: only `#906` (SEO-3, Controller B, draft), which touches no `handoff/**` file.

### NEXT — OWNER
1. **Audit the overlay-gate narrowing (new from wave A-10).** In `check_improve_overlay_additive_acceptance.mjs` and `quick_practice_overlay_additive_acceptance.mjs`, the `sessionRecords.ts` freeze was narrowed from "zero diff" to "zero diff outside import declarations and `//` comment lines", in lock-step in both gates. The entry stays in FORBIDDEN. **This is a controller decision under OR-AUTO, PENDING OWNER AUDIT — not owner-approved.** → ✅ **OWNER-APPROVED 2026-10-03** (recorded by the wave B-10 docs PR; see `DECISION_LOG.md` 2026-10-03 WAVE B-10). Accept it, or reject it (the alternative the builder named: move the generator out of `worksheetModel` instead, which contradicts C1's wording and moves live generator code). Reason and evidence in `DECISION_LOG.md`.

### Carried — still owed
1. **The WAVE A-9 owner items** (none new there), then the WAVE B-8 owner items (the B-8 block below), the WAVE B-7 and DEPS items and everything they carry.

### NEXT — LANES
- **SEO-3 (`#906`, Controller B) proceeds on `4f51da9f`** — Controller B was told to proceed (relay line "BANK-LEAN-1 merged as 4f51da9f6c7e73266922186d05aea6835d334a6d — proceed with §3 step 2."). Per the wave's disjointness note, B commits its prerender capture only after syncing to post-BANK-LEAN-1 trunk.
- **Three new follow-ups, none dispatched** (bodies in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`): `[FU-LAZY-RETRY-NAMED-EXPORT]` (a default export on `SolutionChecker.tsx` so the lazy retry can work), `[FU-CI-SYNTHETIC-ID-BANK-LOAD]` (skip the bank load for `ci:` synthetic ids), `[FU-HPQ-CARD-ID-ON-MEASURE]` (low; tooling — the out-of-repo OR-LIVE script's card locator).
- From now on, a non-question page that gains a static path to the bank turns `bankReach.guard.test.ts` red (`BANK_REACH: protected=11 clean=<11`), and a Predicted Questions page that drops a question from the DOM turns `HighlyProbableQuestions.seo.test.tsx` red.

## ★★★ 2026-10-02 — WAVE A-9 (SEO, CONTROLLER A) — LLMS-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-8 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-8, B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `087678321fa418add419b3a08ab6987b582261ea`**, measured 2026-10-02 (`git ls-remote origin base/approved-thru-437`):
- `08767832` = `#904` (LLMS-1: an accurate `llms.txt` listing the 60 sitemap pages, pinned to the sitemap) — **this wave**; LIVE on www and `/app/llms.txt` since 10:34:33 IST (see `CURRENT_STATE.md`)
- `edc2563c` = `#903` (docs: wave B-8)

No other PR was open at dispatch or when this docs PR was opened (`gh pr list --state open` → `[]`).

### NEXT — OWNER
- **None new from wave A-9.** `llms.txt` was owner-approved in the spec and is verified live; nothing in it waits on the owner.

### Carried — still owed
1. **The WAVE B-8 owner items** (the B-8 block below), then the WAVE B-7 and DEPS items and everything they carry.

### NEXT — LANES
- None dispatched by wave A-9 beyond `#904`. No new FU. From now on, any page added to or removed from the sitemap must be reflected in `llms.txt`, or `llmsTxt.guard.test.ts` goes red (arm (b) for an added `llms.txt` URL; the sitemap side is not pinned the other way — a new sitemap page simply will not be listed until `llms.txt` is edited).

## ★★★ 2026-10-02 — WAVE B-8 (STUDENT DATA + ADMIN, CONTROLLER B) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-7 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-7, DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `ac2208fa975d62bd8f9a9cb75d73def8a323a392`**, measured 2026-10-02 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `ac2208fa` = `#902` (ACTIVITY-DETAIL-1: pages visited + an ordered daily activity feed) — **this wave**; see ROLLOUT in `CURRENT_STATE.md`
- `40c45073` = `#901` (docs: wave B-7)

### ★ RAILWAY DEPLOYED THE MERGE COMMIT ITSELF (D9)
`#902` was the first deploy with Railway's "Wait for CI" OFF (owner ruling D33, wave B-7). GitHub deployment `6800717839` went `in_progress` → SUCCESS by 03:41:21Z, about 2.5 min after the merge *(controller-verified)*. The ruling works.

### NEXT — OWNER, ACTIVITY DETAIL — IN THIS ORDER (none of these was run by the controller or a builder)
1. **Admin:** open a student detail on `/app/admin/students` → the "Pages visited" table and the "Activity" feed in IST; a pre-rollout B-7 day shows "— (not recorded)".
2. **Rule on `[FU-ACTIVITY-DETAIL-MAP-HOLDS]`**: a 1-line `studentDataMap` description edit, or leave it.
3. **(carried from B-7)** confirm the Firestore TTL policy `activityDays` / `expireAt`; the B-7 audit §8 steps.
- The wave's test account `zERbxRKaO8MJK21McFlzUO5eLV23` is already erased *(builder-reported)*.

### Carried — still owed
4. **The WAVE B-7 owner items** (the B-7 block below), then the WAVE DEPS items and everything they carry.

### NEXT — LANES
- None dispatched by wave B-8 beyond `#902`. The new FUs are candidates: `[FU-ACTIVITY-DETAIL-MAP-HOLDS]` waits on the owner; `[FU-ACTIVITY-DETAIL-TOPIC-ALIASES]` and `[FU-ACTIVITY-DETAIL-ADMIN-SIZE]` are act-if-seen.

## ★★★ 2026-10-02 — WAVE B-7 (STUDENT DATA + ADMIN, CONTROLLER B) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE DEPS BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE DEPS, A-8, A-7, B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `2b70eda142053affb1ecd3ffb3e1085f72cbbf2d`**, measured 2026-10-02 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `2b70eda1` = `#900` (docs: wave DEPS, Controller A)
- `a9ae2efc` = `#896` (ADMIN-STUDENTS-1: the read-only admin "Students" page) — **this wave**; see ROLLOUT in `CURRENT_STATE.md`
- `59a93989` = `#898` (DEPS-SEC-1) — **Controller A's**; recorded by Controller A's own handoff (`#900`)
- `8c718fcc` = `#897` (STUDENT-ACTIVITY-1B: bounded page-load hold) — **this wave**
- `441a9274` = `#893` (STUDENT-ACTIVITY-1 PR-1: the first-party activity record) — **this wave**

### ★ RAILWAY NOW DEPLOYS EACH MERGE DIRECTLY (owner ruling D33)
Railway's "Wait for CI" is OFF. It had skipped `#893`'s server half (failing Dependabot jobs) and delayed `#896`'s (search-ping waits for the Vercel rollout by design). Every merge already needs green PR CI with the trunk tree == the PR head tree.

### NEXT — OWNER, STUDENT ACTIVITY — IN THIS ORDER (none of these was run by the controller or a builder)
1. **Firestore TTL policy:** collection group `activityDays`, field `expireAt`. Without it, day docs are not deleted at 90 days. *(The owner is creating it and will confirm, D33.)*
2. **Open `/app/admin/students` as admin** (list + detail). *(It loads for the owner, D33.)* The full list and detail checks are step 3 of `Desktop/diff/report-admin-students-1-2026-10-02.md`: summary cards, newest-first order, masked emails with reveal, coverage labels (never a bare 0 for a student who predates the data), filters, the detail timeline, and no question or answer text anywhere.
3. **Real-browser record check + erasure check:**
   - Use a verifiable account to open 3 sections and run one answer check.
   - In the console, `activityLog/<uid>/activityDays/<IST day>` should have exactly the keys `events`, `expireAt`, `firstSeenMs`, `lastSeenMs` and `sections`.
   - Then erase the account and confirm nothing remains.
   - Every test account created this wave is already erased (`LPyTGx4ymGgFPiahbAIXdSNFxYp2`, `rLlqhHv6BZV5XCCy63vuowZDNV52`, `ntojFXzWgVdJbz1vNXHwKnuSPlG3`).
- ⚠ A Railway deploy can take ~20 min (measured while "Wait for CI" was still on, D30). Alarm only on a deployment going INACTIVE without success, never on elapsed time.

### Carried — still owed
4. **The WAVE DEPS owner items** (the DEPS block below: review `#899`, the authenticated live round-trip), then **the WAVE A-8 owner items** and everything they carry (B-6, C-2, B-5, B-4 fair-use, B-2 RAZORPAY-1 owner test).

### NEXT — LANES
- None dispatched by wave B-7 beyond `#893`, `#897` and `#896`. The new FUs are candidates. `[FU-ANALYTICS-HEADER-FIRST-PARTY-EXCEPTION]` and `[FU-PRIVACY-LAST-UPDATED]` are one-line follow-ups; `[FU-ADMIN-GATE-NO-REVOKE-CHECK]` and `[FU-ADMIN-GATE-TWO-COPIES]` touch the same shared admin gate.

## ★★★ 2026-10-02 — WAVE DEPS (OPS, CONTROLLER A) — DEPS-SEC-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-8 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-8 block and every block below stand unchanged. Wave B-7's merges (`#893`, `#897`, `#896`) belong to B-7's own handoff.)*

**TRUNK IS `a9ae2efcaf83d7bdadbf40151620f00b1a4200e0`**, measured 2026-10-02 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `a9ae2efc` = `#896` (B-7, STUDENT-ACTIVITY-1 PR-2), which carried `#898`'s dependencies onto Railway (owner manual redeploy, `6799193524`; Railway Wait-for-CI is now OFF)
- `59a93989` = `#898` (DEPS-SEC-1) — **this lane**; Vercel COMPLETE 100%; Railway skipped this commit under the old Wait-for-CI setting (see `CURRENT_STATE.md`)
- `8c718fcc` = `#897`, `441a9274` = `#893` (B-7)

Open at the time of writing, besides this docs PR: `#899` (Dependabot npm minor/patch group, 18 updates).

### NEXT — OWNER
1. **Review `#899`.** It touches `pnpm-workspace.yaml`; confirm the 83 overrides (79 platform strips + `esbuild: 0.27.3` + esm-loader + the two DEPS-SEC-1 lines) and `minimumReleaseAge` survive.
2. *(Settled by the owner, 2026-10-02.)* Railway's "Wait for CI" is OFF, so a red Dependabot run can no longer skip a deploy. Optional: `ignore` entries for override-pinned packages to stop the red runs.

### Carried — still owed
3. **The WAVE A-8 owner items** and everything they carry.

### NEXT — LANES
- None dispatched by this lane beyond `#898`. Candidate lanes: `[FU-DEPENDABOT-VERSION-NOCHANGE-SKIPS-RAILWAY]` (optional, noise only now), `[FU-DEPENDABOT-ACTIONS-ENTRY-PURPOSE]` (comment-only).

## ★★★ 2026-10-01 — WAVE A-8 (OPS, CONTROLLER A) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-7 BLOCK BELOW ON TRUNK SHA ONLY
*(A-7's owner item 1 (rule on the stale §4 paths) is SETTLED by `#894`. A-7's item 2 (hand `AGENTS.md` to the Razorpay consultant) is carried as item 2 below. The owner items of the WAVE B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `abb7c055ef84e8d4df57c330bc80b8a6a6f5107c`**, measured 2026-10-01 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `abb7c055` = `#894` (AGENTS-MD-2: real §4 paths, root `.env` ignored, guards) — **this wave**; deployed normally, see ROLLOUT in `CURRENT_STATE.md`
- `0d6c38f9` = `#892` (docs: wave A-7, Controller A) — **A-7 AUDIT PASS**

Open at the time of writing, besides this docs PR: `#893` (STUDENT-ACTIVITY-1 PR-1, `lane/student-activity-1`; not this controller's lane) and `#876` (Dependabot, `actions/setup-node` 4 → 7).

### NEXT — OWNER
1. **GitHub → repo Settings → Code security → enable Secret scanning and Push protection** if offered for this repository. This is the server-side backstop to the new `.gitignore` block: it blocks a push that contains a recognised key, such as a Razorpay secret.
2. **Give the Razorpay consultant `AGENTS.md`** (repo root) before their first PR. Its `.env` guidance is now true for the whole repo.

### Carried — still owed
3. **The WAVE B-6 owner items** (the B-6 block below, items 1–4) and everything it carries (C-2, B-5, B-4 fair-use, B-2 RAZORPAY-1 owner test).

### NEXT — LANES
- None dispatched by wave A-8 beyond `#894`. Open ops FUs: `[FU-MOJIBAKE-UNTRACKED-BLIND]`, `[FU-MOJIBAKE-SKIPS-GITIGNORE]` (one scanner lane could take both), `[FU-OR15-UNDEFINED]`, `[FU-CHECK-IGNORE-V-NEGATION-EXIT]` (documentation only).

## ★★★ 2026-10-01 — WAVE A-7 (OPS, CONTROLLER A) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-6 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-6, C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged.)*

**TRUNK IS `640eb4cb72e957107b4687609fbf6bdb85cd3fb3`**, measured 2026-10-01 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `640eb4cb` = `#891` (AGENTS-MD-1: tool-neutral `AGENTS.md` + two corrected `CLAUDE.md` §5 lines) — **this wave**; deployed normally, see ROLLOUT in `CURRENT_STATE.md`
- `55762e37` = `#890` (docs: wave B-6, Controller B)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `prerender-capture.yml`, `search-ping.yml`).

### NEXT — OWNER
1. **Rule on `[FU-CLAUDE-MD-S4-STALE-PATHS]`.** `CLAUDE.md` §4 protects `lazytopper/src/components/DesktopShell.tsx` and `vite.config.ts`, and neither path exists. The real files are `lazytopper/src/components/desktop/DesktopShell.tsx` and `lazytopper/vite.config.ts`. A fix must change `CLAUDE.md` §4 and `AGENTS.md` in ONE PR, because the guard keeps the lists equal.
2. **Give the Razorpay consultant `AGENTS.md`** (repo root) before their first PR. Test-mode keys go in `lazytopper/.env` only, because a root `.env` is NOT git-ignored (`[FU-ROOT-ENV-NOT-GITIGNORED]`).

### Carried — still owed
3. **The WAVE B-6 owner items** (the B-6 block below, items 1–4) and everything it carries (C-2, B-5, B-4 fair-use, B-2 RAZORPAY-1 owner test).

### NEXT — LANES
- None dispatched by wave A-7 beyond `#891`. The four new FUs are candidates. `[FU-ROOT-ENV-NOT-GITIGNORED]` is a one-line `.gitignore` lane and protects the consultant's keys.

## ★★★ 2026-10-01 — WAVE B-6 (MONEY, CONTROLLER B) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE C-2 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE C-2, B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `5eeaf916668ad137d9218bfe3418d111668dce91`**, measured 2026-10-01 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `5eeaf916` = `#889` (TRIAL-ON-SIGNUP-1b: honest after-trial wording — keep free Basic or upgrade to Premium) — **this wave**; LIVE on merge (no flag), see ROLLOUT in `CURRENT_STATE.md`
- `ef4115b3` = `#888` (docs: wave C-2, Controller C)
- `1229d465` = `#887` (TRIAL-ON-SIGNUP-1: a new account's 7-day trial starts at sign-up, once; locks list what is free on Basic) — **this wave**; LIVE on merge (no flag)
- `5f021139` = `#886` and `97f48dcb` = `#885` — #885 (97f48dcb) and #886 (5f021139) merged before #887 — their handoff landed in #888 (ef4115b3), Controller C's wave C-2 docs.

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `prerender-capture.yml`, `search-ping.yml`).

### NEXT — OWNER, TRIAL ON SIGN-UP — IN THIS ORDER (none of these was run by the controller or a builder)
1. **Real browser, signed out** (CLAUDE.md §6 — a live round trip; production App Check refuses headless browsers): `/app/check-improve` free check → Google or phone sign-up → expect "Your 7-day trial is on ✅ Ends <date>" → "Check my next answer" → a graded check. This closes `[FU-TRIAL-ON-SIGNUP-C-CANARY]` and `[FU-TRIAL-ON-SIGNUP-A-GOOGLE-LIVE]` (for the Google leg, also confirm `subscriptions/{uid}` has the trial at creation and exactly one `trial_start`; steps in the builder's report). While there, read the confirmation's after-trial line and its "See plans →" link (`#889`).
2. **Delete 3 prod Firebase test accounts** (Auth user + `subscriptions/{uid}`; the third also has one graded C&I attempt): `cVk72VqGObVgkgpEJZe3QPH0WPV2`, `GCjDRKc4OOgVTVsi2Jc4pr51YnP2`, `UgMRv95h2DROdWAChJytyLeDIZl1` (emails in `Desktop/diff/report-trial-on-signup-1-2026-10-01.md`).
3. **Rule on `[FU-TRIAL-UNVERIFIED-EMAIL-CAN-START]`** — `#887` now starts the trial at email sign-up, before verification (owner ruling A, controller D4).
4. **Delete the `#889` test accounts in production Firebase Auth** (plus any matching `subscriptions/{uid}`): search by the prefix `trial-on-signup-1b.acceptance+` — one is known, up to 2 more exist (builder-reported error: it exceeded its one-account limit).

### Carried — still owed
5. **The WAVE C-2 owner items** (the C-2 block below, items 1–4).
6. **The WAVE B-5 owner steps** (the B-5 block below, items 1–4): delete its 3 acceptance accounts; finish its live case (a) with a real inbox; rule on `[FU-TRIAL-OVERWRITES-ENDED-PASS-PLAN]` (and `[FU-TRIAL-UNVERIFIED-EMAIL-CAN-START]`, item 3 above); GA4 `trial_start` key event (controller suggestion).
7. **The WAVE B-4 fair-use steps**: live-verify FAIR_USE as a trial student, **then** set `FAIR_USE_ENFORCE=1` (exactly `1`) on Railway and live-test.
8. **The WAVE B-2 RAZORPAY-1 owner test** before production payments.

### NEXT — LANES
- None dispatched by wave B-6 beyond `#887` and `#889`. The eight new FUs are candidates; two are owner live runs. `[FU-TRIAL-WORDING-SEE-PLANS-FREECHECK]` is the small copy-and-link follow-up to `#889`.

## ★★★ 2026-10-01 — WAVE C-2 (ANALYTICS + FREE CHECK, CONTROLLER C) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-5 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE B-5, A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `1229d4659fea4c1bdf0a7035e917da2853e9e86e`**, measured 2026-10-01 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `1229d465` = `#887` (TRIAL-ON-SIGNUP-1, Controller B, wave B-6) — **NOT this wave; not recorded here** (its handoff belongs to Controller B)
- `5f021139` = `#886` (SIGNUP-NUDGE-1: a free check that ends in a sign-up) — **this wave**; LIVE, owner-proven on www
- `97f48dcb` = `#885` (FUNNEL-EVENTS-1: three Check & Improve funnel events, names only) — **this wave**; LIVE, owner-proven on www
- `2a287a30` = `#884` (docs: wave B-5)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `.github` only).

### ★ STANDING — A FREE-CHECK LIVE PROOF NEEDS AN OWNER BROWSER
App Check refuses automated (headless) browsers on canary AND www, at the read step, before any API call; Vercel previews have the free-check flag off by ruling (`[FU-PREVIEW-FREECHECK-FLAG]`, DECIDED). So an agent cannot prove a free-check flow live: the proof is an owner private-window run on www (`[FU-FUNNEL-LIVE-PROOF-HEADLESS-APPCHECK]`).

### NEXT — OWNER, IN THIS ORDER (none of these was run by the controller or a builder)
1. **GA4 → Admin → Events → Recent events:** `check_question_read`, `check_answer_added`, `check_graded` appear. **Do NOT star them** (funnel steps, not conversions). The ads session builds the GA4 **Funnel exploration**: `page_view` on /check-improve → read → added → graded → `sign_up` / `trial_start`.
2. **OWNER-OWED — the FUNNEL-EVENTS-1 signed-in live check** (spec §3 b; CLAUDE.md §6 live round trip): signed in as a premium/trial student on www, DevTools → Network filtered on `collect` → read a question (one `en=check_question_read`), type an answer (one `en=check_answer_added`), grade (one `en=check_graded`); re-read + re-grade send nothing new; each hit carries only the name.
3. **Wave C-2 final audit** (`Desktop/diff/audit-request-wave-c2-final-<date>.md`): confirm or reverse **D9** (two bar mounts), **D10** (grouped tags Knowledge gap / Careless), **D11** (S1d omitted), and answer `[FU-SIGNUP-NUDGE-S1D-REVISIT]`.
4. **Rule on `[FU-GA4-PREVIEW-HITS-PROD-PROPERTY]`** (preview deployments send GA4 hits to the production property).
- **D15, for wave B-6 (Controller B), not C-2:** the `#886` trial line is being rewritten there; this wave changes no copy.

### Carried — still owed
5. The WAVE B-5 owner items (the 3 acceptance accounts, live case (a), the two owner-ruling FUs, the `trial_start` key event) and the WAVE B-4 / B-2 steps stand.

### NEXT — LANES
- None dispatched by wave C-2 beyond `#885` and `#886`. Candidates: `[FU-FUNNEL-OVERLAY-EVENTS]`, `[FU-PRACTICE-CARD-LITERAL-U2192]`, and the S1d link if the owner rules for it.

## ★★★ 2026-09-29 — WAVE B-5 (MONEY, CONTROLLER B) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-6 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-6, C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `12b8a9853918bbc9828b1740074765e340a741f2`**, measured 2026-09-29 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `12b8a985` = `#883` (TRIAL-CTA-1: "Start 7-day trial" actually starts the trial) — **this wave**; LIVE on merge (no flag), see ROLLOUT in `CURRENT_STATE.md`
- `d7444171` = `#882` (docs: wave A-6)
- `605f98c0` = `#881` (TEST-CLOCK-2)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `prerender-capture.yml`, `search-ping.yml`).

### NEXT — OWNER, TRIAL — IN THIS ORDER (none of these was run by the controller or a builder)
1. **Delete the 3 acceptance accounts on production Firebase** (Auth user + `subscriptions/{uid}` where present): `T5iwfPC4A3NQh9KViMnc9twFv7K2`, `6lIycz2MIndMmq4GAmwvo3Ik4zG2`, `PuXMbQwrJQaGFYay520DXd3Z0SE2` (emails in `Desktop/diff/report-trial-cta-1-2026-09-29.md`).
2. **Finish live case (a) with a real inbox** (CLAUDE.md §6 — a live round trip): signed out → Pricing → Start 7-day trial → sign up → verify → expect "Your trial is active" and the `subscriptions/{uid}` trial fields.
3. **Rule on `[FU-TRIAL-OVERWRITES-ENDED-PASS-PLAN]` and `[FU-TRIAL-UNVERIFIED-EMAIL-CAN-START]`** (both change trial eligibility or write meaning, so neither was done in `#883`).
4. *(controller suggestion, not in the spec)* **GA4:** mark `trial_start` as a key event and import it as the Ads conversion (no code needed).

### Carried — still owed
5. **The WAVE B-4 fair-use steps** (the WAVE B-4 block below, items 1–3): live-verify FAIR_USE as a trial student, **then** set `FAIR_USE_ENFORCE=1` (exactly `1`) on Railway and live-test.
6. **The WAVE B-2 RAZORPAY-1 owner test** before production payments (the WAVE B-4 block below, item 4).

### NEXT — LANES
- None dispatched by wave B-5 beyond `#883`. The four new FUs are candidates; two of them wait on the owner rulings in item 3.

## ★★★ 2026-09-29 — WAVE A-6 (CONTROLLER A) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE C-1 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE C-1, A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `605f98c012976aec9e4e3d8202b4244da71d0c93`**, measured 2026-09-29 (`git ls-remote origin base/approved-thru-437`):
- `605f98c0` = `#881` (TEST-CLOCK-2: a second CI clock at 00:15 IST, 15 Feb 2030) — **this wave**
- `146de2b7` = `#880` (docs: wave C-1)
- `6d61a6e1` = `#879` (GA4-1)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `prerender-capture.yml`, `search-ping.yml`).

### ★ STANDING — NO TIME-BOMBS
Any test that compares against "now" pins its clock. CI now enforces it at TWO instants: "Test clock at 2030" (`2030-06-15T06:30Z`, `#877`) and "Test clock at IST midnight, board season" (`2030-02-14T18:45Z`, `#881`). A test that takes "today" as the UTC date fails the second.

### NEXT — OWNER (none of these was run by the controller or a builder)
1. WAVE C-1 item 4's first half (a second CI clock instant) is **DONE** (`#881`). Everything else in the WAVE C-1 owner list stands: the legal review before Google Ads, GA4 admin, the optional smoke-view filter, and the A-4 Android live check.

### NEXT — LANES
- None dispatched by wave A-6. The WAVE C-1 candidates stand.

## ★★★ 2026-09-29 — WAVE C-1 (CONTROLLER C) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-5 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-5, A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `6d61a6e15f1e3758267eb89d7a0d2fa28e195710`**, measured 2026-09-29 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `6d61a6e1` = `#879` (GA4-1: Google Analytics 4 for ad conversions, redacted addresses, no tag on `/u/` links) — **this wave**; LIVE at 100% on www
- `b50d5dce` = `#878` (docs: wave A-5)
- `d049a4f9` = `#877` (TEST-CLOCK-SWEEP)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7).

### ★ STANDING — GA4 IS THE ONE ANALYTICS EXCEPTION
Owner ruling (a), 2026-09-29: GA4 (`G-1T8Q12H4RQ`) supersedes the DPDP §9(3) analytics rule **for that tag only**; the rule stands for everything else. Its security properties are owner-required and pinned by tests: `send_page_view: false` with manual redacted page views; **no Google tag at all on `/u/`**; `page_location` keeps only `gclid` / `utm_*`. A lane that adds a route with a secret in its path must handle it in `analytics.ts`, the Vercel `beforeSend` regex AND the GA4 snippet (see `OPEN_QUESTIONS` 2026-09-29).

### NEXT — OWNER (none of these was run by the controller or a builder)
1. **A legal review before the Google Ads campaign starts.** The controller's recorded DPDP risk: remarketing a mostly-under-18 audience is what DPDP Act §9(3) names; Google's under-18 ad-personalisation policy was not verified.
2. **GA4 admin** (spec §4, as amended by rulings (c) and (d)): data retention **2 months**; link GA4 ↔ Google Ads; mark **`sign_up`** as a key event; import it into Google Ads as the **primary** conversion. (Enhanced measurement OFF: DONE. Signals: ON, per ruling 2.)
3. *(optional)* Filter the two smoke page views (`gclid=TESTGCLID123`, `utm_source=t`) out of the GA4 property.
4. WAVE A-5 item 1 (a second CI clock instant) and WAVE A-4 item 1 (the Android live check) still stand.

### NEXT — LANES
- None dispatched. Candidates: `[FU-GA4-ENHANCED-MEASUREMENT-VERIFY]` (a headless re-proof, no code) · `[FU-GA4-PRIVACY-LAST-UPDATED]` (one line + CI regeneration) · `[FU-GA4-DATAMAP-ENTRY]` (the DPDP data map row).

## ★★★ 2026-09-29 — WAVE A-5 (CONTROLLER A) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-4 BLOCK BELOW ON TRUNK SHA ONLY
*(The owner items of the WAVE A-4, A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `d049a4f922abf5ed952cfbc825b5ad1e9610d940`**, measured 2026-09-29 (`git ls-remote origin base/approved-thru-437`):
- `d049a4f9` = `#877` (TEST-CLOCK-SWEEP: every PR also runs vitest + the ops matrix at a 2030 clock) — **this wave**
- `efca7daf` = `#874` (docs: wave A-4)
- `d793d903` = `#875` (TEST-CLOCK-1: the fair-use tests pin their clock)

Open at the time of writing, besides this docs PR: `#876` (Dependabot, `actions/setup-node` 4 → 7; `prerender-capture.yml`, `search-ping.yml`).

### ★ STANDING — NO TIME-BOMBS
Any test that compares against "now" pins its clock. Every spec §3 adds "the lane's test files pass with the system clock set to 2030". CI enforces it since `#877` (the step "Test clock at 2030").

### NEXT — OWNER (none of these was run by the controller or a builder)
1. *(decision)* **A second CI clock instant?** One mid-year 06:30Z instant cannot catch an IST-midnight or board-season bomb, and `#875`'s was an IST-midnight bomb. The controller recommends yes, as a small lane (`[FU-TEST-CLOCK-SECOND-INSTANT]`).
2. WAVE A-4 item 1 still stands: live-verify the landing on a real Android phone.

### NEXT — LANES
- None dispatched. Candidate: TEST-CLOCK-SECOND-INSTANT, if the owner rules yes on item 1.

## ★★★ 2026-09-28 — WAVE A-4 (CONTROLLER A) — CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-3 (FINAL) BLOCK BELOW ON TRUNK SHA AND ITS ITEMS 1 AND 3 ONLY
*(The owner items of the WAVE A-3 (FINAL), B-4, A-3 (CONTINUED), B-3, A-3, B-2, A-2 and B-1 blocks below stand unchanged, except as stated here.)*

**TRUNK IS `7be9bdd590aaac3b96ece6e76d1b8a2082e06b32`**, measured 2026-09-28 (`git ls-remote origin base/approved-thru-437`):
- `7be9bdd5` = `#873` (PERF-CLS-3: the landing's serif headings are sized in `em`, not `ch`; rolled out ALONE) — **this wave**
- `2956c40f` = `#872` (docs: wave A-3 final)

Open at the time of writing, besides this docs PR: none. `#871` PERF-CLS-2 is **CLOSED** under spec C3; its branch `lane/perf-cls-2` is kept.

### NEXT — OWNER (none of these was run by the controller or a builder)
1. **Live-verify the landing on a real Android phone.** Open `https://www.lazytopper.com/app/` on a first load over mobile data. The headline and hero text should not jump when the fonts arrive. The harness reads Android-like CLS 0.0053 on www *(subagent-reported)*.
2. *(optional)* **Decide whether to keep `#871`'s Android-only gain** (0.0053 → 0.0019). C3 requires a drop in both font environments, and Windows is already 0. The controller recommends **no**: both are far under 0.05, and `#871` adds two font faces and a stack change for 0.0034.
3. A-3 (final) item 1 (decide the `ch` headings) is **DONE** (`#873`). Its item 3 is replaced by item 1 here. Its items 2 and 4 still stand: live-verify ROOTENTRY-1's signed-in path, and (optional) check the Vercel firewall.

### NEXT — LANES
- None dispatched. `[FU-LANDING-RESIDUAL-0046]` and `[FU-LANDING-CH-BODY-WIDTHS]` are watch-only.

## ★★★ 2026-09-28 — WAVE A-3 (CONTROLLER A) FINAL — CLOSED (docs, third PR) — THIS BLOCK SUPERSEDES THE WAVE B-4 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede the owner items of the WAVE B-4, B-3, B-2, A-2 or B-1 blocks below, which stand unchanged. From the WAVE A-3 (CONTINUED) block below (`#868`), items 0–2 are DONE and items 3–6 still stand:
- item 0: the owner granted `App.tsx:340`, and ROOTENTRY-1 `#867` merged;
- item 1: the owner chose the push trigger, and SEARCHPING-3 `#869` merged;
- item 2: the owner added `GSC_SERVICE_ACCOUNT`.
★ That block's explanation of the owner's CLS 0.0771 ("a measurement taken before `#859` reached 100%") is WRONG. See the dated CORRECTION in `CURRENT_STATE.md`.)*

**TRUNK IS `069dfdeb716582aca6ebf43c1cdb08af514ead89`**, measured 2026-09-28 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `069dfdeb` = `#869` (SEARCHPING-3: search-ping runs on every trunk push) — **this wave**
- `6f55c66e` = `#870` (docs: wave B-4 — Controller B)
- `7b94ae00` = `#867` (ROOTENTRY-1: RootEntry renders the landing while auth loads; no BottomNav on `/`; rolled out ALONE) — **this wave**
- `2068c306` = `#868` (docs: wave A-3 continued)

Open at the time of writing, besides this docs PR: `#871` PERF-CLS-2 (**DRAFT, STOPPED — must not merge as it stands**).

### NEXT — OWNER (none of these was run by the controller or a builder)
1. **Decide the landing's `ch`-sized headings** (`[FU-LANDING-CH-MAXWIDTH-PRIMARY-SEGMENT]`). PERF-CLS-2's granted Android fallback faces made Android CLS worse: 0.0638 → ~0.1195 *(subagent-reported)*. The builder traced the cause to `Welcome.tsx:271` (h1 `max-width:11ch`) and the h2s at `:284` / `:306` / `:312`. While Fraunces' latin-ext segment has loaded and latin has not, `ch` resolves to 0.5em and the h1 re-wraps. Grant those four lines `ch` → `em` (`7.32em` / `10.05em` / `10.77em` / `10.81em`, subject to a wrap check at 360–1280). The builder measured the `ch` fix alone on www at 0.0049–0.0053, and with `#871` at 0.0015–0.0019. **Controller recommends:** its own lane, merged ALONE, with the font-environment matrix and the content-absent control; then re-measure `#871` on top and merge it only if it helps both environments, else close it.
2. **Live-verify ROOTENTRY-1's signed-in path** (CLAUDE.md §6): signed in, open `https://www.lazytopper.com/app/` on a phone → it lands on `/browse`; on desktop → the home. The signed-out path is proven on www (landing-absent 0 ms ×20, final `/app/` ×20, BottomNav 0 ×20); the signed-in path is only unit-tested (no test account) *(subagent-reported)*.
3. **Live-verify the landing on a real Android phone** once the `ch` fix is live: on a cold first load over mobile data, the headline and hero text do not jump when the fonts arrive.
4. *(optional)* **Check the Vercel firewall / Attack Challenge Mode** (`[FU-PROD-VERCEL-CHALLENGE-403]`). After many automated loads, www challenged this machine (`403`, `X-Vercel-Mitigated: challenge`). When the controller checked, the challenge was transient and IP-scoped. Whether real students are ever challenged is unverified.
5. **Watch the push runs** (`[FU-SEARCHPING-PUSH-WAIT-BUDGET]`, watch-only). The first push run waited 19 m 13 s of its 30-min budget, because it started 16 min behind the previous rollout *(subagent-reported)*. A red run pings nothing; the next push, or `gh workflow run search-ping.yml -f sha=<trunk sha>`, recovers it.
6. **Standing for every future CLS gate (owner, 2026-09-28):** a content-absent control (how long the page content is absent, and the final URL) AND a font-environment matrix: Windows-like (Georgia / Arial present) + Android-like (Linux, no Georgia / Arial, Roboto + Noto Serif). Record the font set (`fc-list`) with every CLS number (`[FU-CLS-HARNESS-FONT-ENV-PINNED]`). This adds to `#868`'s standing rules (sitemap + lastmod in page-regenerating allowlists; slow-4G + throttled CPU binding).
7. **The WAVE B-4, B-3, B-2, A-2 and B-1 owner steps, and `#868`'s items 3–6, still stand** (the blocks below). This docs lane did not re-check whether any has since been done.

## ★★★ 2026-09-28 — WAVE B-4 (MONEY, CONTROLLER B) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-3 (CONTINUED) BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede the owner items of the WAVE A-3 (CONTINUED), B-3, A-3, B-2, A-2 or B-1 blocks below, which stand unchanged — except that the WAVE B-3 block's fair-use steps are replaced by steps 1–3 below: its step 1 (`FAIR_USE_PAPER_SECRET`) is DONE by the owner (`POST /api/usage/paper` answers 401 unsigned, per the B-4 dispatch); its step 3 (decide `[FU-FAIR-USE-MINT-NO-REFUND]` + fix `[FU-FAIR-USE-SOLUTIONCHECKER-PANEL]`) is DONE by `#866`; and its step 2 (signed-in page-level screenshots) is replaced, per the B-3 audit, by the live test in step 3 below. `[FU-FAIR-USE-UI-PREVIEW-SHOTS]` itself stays open on the board.)*

**TRUNK IS `7b94ae00782914db698bdd6f1e77c3b7ee73b063`**, measured 2026-09-28 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `7b94ae00` = `#867` (ROOTENTRY-1 — merged 7b94ae00 (A3's; details owed by A3))
- `2068c306` = `#868` (docs: wave A-3 continued — Controller A; records `#857`, `#863`, `#859`, `#865` and ROOTENTRY-1 `#867` stopped; not restated here)
- `b6da0c6f` = `#866` (FAIR-USE-3: lazy paper refund, one-transaction mint, limits from the server, SolutionChecker limit panel — dark until `FAIR_USE_ENFORCE=1`) — **this wave**; rolled out alone, see ROLLOUT in `CURRENT_STATE.md`
- `39059fd6` = `#864` (docs: wave B-3)

Open at the time of writing, besides this docs PR: `#869` `lane/searchping-3` (Controller A's product PR; not docs). `#867` has since merged (`7b94ae00`, above).

### NEXT — OWNER, FAIR USE — IN THIS ORDER (none of these was run by the controller or a builder)
1. *(optional)* **Tune the `FAIR_USE_TRIAL_*` limits on Railway.** Since `#866`, `/api/usage/me` returns `trial.limits` and every fair-use sentence takes its number from there, so the student copy follows automatically *(subagent-reported)*.
2. **Live-verify as a trial student** (CLAUDE.md §6 — static gates are not sufficient): mint a paper → confirm the new Firestore `paperPasses` entry `{issuedAtMs, surface}`; grade that paper → confirm `gradedAtMs` appears; confirm `/api/usage/me` shows `trial.limits` *(subagent-reported)*.
3. **Then set `FAIR_USE_ENFORCE=1` (exactly `1`) on Railway and live-test.** Per the B-3 audit, this live test replaces the D6 signed-in screenshots.

### NEXT — OWNER, PAYMENTS
4. **The wave B-2 RAZORPAY-1 owner test is still owed before production payments:** Railway `PAYMENTS_ENABLED=1`, Vercel **Preview-only** `VITE_PAYMENTS_ENABLED=1`, a test-card pass on a preview, confirm premium + `passEnd` (detail in the WAVE B-2 block below). Live keys and switching production on are the owner's call.

### Still owed from earlier waves
5. **The wave B-1 owner steps** (the rules mutation proof → `deploy:firestore-rules` → `PASS_ADMIN_SECRET` on Railway → METER-1 live-verify; rulings `[FU-PASS-TRIAL-AFTER-EXPIRY]` and admin-tool Gemini spend; the wave B-1 final audit) and the **wave B-2** live-verify of FAIR-USE-1 and owner call `[FU-FAIR-USE-TRIAL-COUNT-ON-UNREADABLE]`. This docs lane did not re-check whether any of them has since been done.
6. **The WAVE A-3 (CONTINUED) owner items** (the block below, `#868`) stand unchanged.

### FLAGGED FOR THE OWNER (controller-reported in ROLLOUT, `CURRENT_STATE.md`)
7. **From about 13:56Z www answers non-browser clients with a Vercel Security Checkpoint** (403, `X-Vercel-Mitigated: challenge`) — a platform firewall setting that no B-4 file touches. Not investigated by this docs lane.

## ★★★ 2026-09-28 — WAVE A-3 (CONTROLLER A) CONTINUED — CLOSED (docs, second PR) — THIS BLOCK SUPERSEDES THE WAVE B-3 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede the WAVE B-3 block's owner items (fair use, payments), nor the WAVE B-2, A-2 or B-1 blocks' owner items, which stand unchanged. From the WAVE A-3 block below (`#862`): items 1–4 are DONE or RULED — 1 the owner allowed `sitemap.xml` + `lastmod.json`, and `#859` merged; 2 `#855` merged, and `#857` merged; 3 phase 2 was ruled and fixed by `#863`; 4 the 31ch line was granted and fixed inside `#859`. Its item 5 (live-verify BOARD-DATE-1) and item 6 still stand.)*

**TRUNK IS `b6da0c6f46ffaf4aa285cef7267fc982b27966e8`**, measured 2026-09-28 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `b6da0c6f` = `#866` (FAIR-USE-3 — the B controller; covered by that controller's handoff)
- `69229cc5` = `#865` (SEARCHPING-2b: search-ping can be dispatched for a SHA) — **this wave**
- `0e2af785` = `#859` (PERF-CLS-1: the landing text stops jumping when fonts arrive; rolled out ALONE) — **this wave**
- `39059fd6` = `#864` (docs: wave B-3 — Controller B3)
- `4dd175d9` = `#861` (FAIR-USE-UI-1 — Controller B3; covered by B3's handoff)
- `ae52a5ad` = `#863` (PHASE2-DATE-1: phase 2 = 15 May 2027; predicted exact days say "(expected)") — **this wave**
- `2346b802` = `#857` (SEARCHPING-2: ping only once a release is live on www) — **this wave**
- `53065a54` = `#855` (Dependabot npm-minor-and-patch — merged by the owner)
- `66f17eb3` = `#862` (docs: wave A-3, first PR)

Open at the time of writing, besides this docs PR: `#867` ROOTENTRY-1 (draft, STOPPED on `App.tsx:340`).

### NEXT — OWNER (none of these was run by the controller or a builder)
0. **ROOTENTRY-1 `#867` — decide the BottomNav at `/`** (`[FU-ROOTENTRY-BOTTOMNAV-AT-ROOT]`). The fix (render the landing while auth loads) works inside the `RootEntry` grant, but a signed-out mobile visitor kept on `/` sees the 5-tab BottomNav over the public landing (fully visible 700–1023 px) *(subagent-reported)*. Either grant `App.tsx:340` — add `current === "/" ||` before `current === "/welcome" ||` (controller recommends) — or rule that signed-out mobile goes to `/welcome` after auth resolves. Until then production shows the landing absent from `#root` for 1159–1666 ms on every first load. Runbook: `report-rootentry-1-2026-09-28.md`.
1. **Decide the permanent search-ping trigger** (`[FU-SEARCHPING-NO-PROD-DEPLOYMENT-EVENT]`). Vercel Rolling Releases post no GitHub `Production` deployment event, so `search-ping.yml`'s `deployment_status` trigger has not fired since `7152ef06` *(subagent-reported)*. Options: fix the Vercel GitHub integration so Production deployments post again, or add a push-to-trunk trigger that runs the same wait + ping. **Until then, after each release reaches 100%, dispatch one run by hand:** `gh workflow run search-ping.yml -f sha=<trunk sha>` (`#865`). The first dispatched run's result is in `CURRENT_STATE.md`.
2. **Tell Google — add the `GSC_SERVICE_ACCOUNT` secret** (`[FU-SEARCHPING-GSC-NOT-CONFIGURED]`; + `vars.GSC_SITE_URL` if the property is not `https://www.lazytopper.com/`). The first dispatched run (`36424972014`, SUCCESS) pinged IndexNow (HTTP 200, `changed=1`) but logged "GSC skipped — GSC_SERVICE_ACCOUNT not configured" *(subagent-reported)*: Bing / IndexNow engines are told, Google is not. This was the WAVE A-1 block's "optional" item; it is no longer optional if Google should hear about changes.
3. **Live-verify** (CLAUDE.md §6): signed in, `/onboarding` shows Phase 2 as 15 May 2027 (expected) with a labelled Phase 1 row (`#863`). BOARD-DATE-1's live-verify (`#862` item 5) still stands; ROOTENTRY-1's signed-in path once `#867` merges.
4. **Not owner-blocking, next lanes when convenient:** `[FU-PROMPTGRIND-STALE-2026-DATES]` (stale 2026 phase dates in an LLM prompt with no live caller), `[FU-PHASE2-CONST-FROZEN-PER-LOAD]`, `[FU-ONBOARDING-2025-26-HEADING]`, and the PERF-CLS-1 font FUs (`[FU-CBSE2027-FONT-STACK-NO-FALLBACK]`, `[FU-STYLES-CSS-SPACEGROTESK-IMPORT]`, `[FU-MOB-FONT-DISPLAY-STACK]`, `[FU-ANDROID-NO-GEORGIA-ARIAL]`).
5. **Standing for every future spec (owner, 2026-09-28):** a spec that regenerates pages allows `lazytopper/public/sitemap.xml` + `lazytopper/prerendered/lastmod.json` (CI artifact only); layout-shift measurement is bound to slow-4G + throttled CPU — and a CLS number alone cannot see a blank (an unmount/remount is never scored), so a first-load measurement also records how long the page content is absent and the final URL.
6. **The WAVE B-3, B-2, A-2 and B-1 owner steps still stand** (the blocks below). This docs lane did not re-check whether any has since been done.

## ★★★ 2026-09-28 — WAVE B-3 (MONEY, CONTROLLER B) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-3 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner items, nor the WAVE B-2, A-2 or B-1 blocks' owner items, which stand unchanged — except that the WAVE B-2 block's item 4 (`[FU-PRICING-COPY-WHEN-PAYMENTS-ON]`) is now DONE by `#858`, and its item 1 ("leave `FAIR_USE_ENFORCE` unset until FAIR-USE-2 ships and the surface-forgery FU is decided") is replaced by the ordered steps 1–4 below.)*

**TRUNK IS `4dd175d9c193242e5c51a764d06991a9a5eca6b6`**, measured 2026-09-28 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `4dd175d9` = `#861` (FAIR-USE-UI-1: students can see their fair-use limits — dark until `FAIR_USE_ENFORCE=1`) — **this wave**; rolled out alone, see MERGE-861 / ROLLOUT in `CURRENT_STATE.md`
- `ae52a5ad` = `#863` (PHASE2-DATE-1 — landed by Controller A, wave A-3; not written up here)
- `2346b802` = `#857` (SEARCHPING-2 — landed by Controller A, wave A-3; not written up here)
- `53065a54` = `#855` (Dependabot npm-minor-and-patch)
- `66f17eb3` = `#862` (docs: wave A-3 — Controller A)
- `cfe88001` = `#860` (FAIR-USE-2: paper passes are server-issued; dark) — **this wave**
- `42733aa6` = `#858` (PAYCOPY-1: pricing copy ready for payments; flag-off byte-identical) — **this wave**
- `15ae5047` = `#856` (BOARD-DATE-1 — Controller A, wave A-3)
- `7152ef06` = `#854` (docs: wave B-2)

A-3's SEARCHPING-2 `#857`, PHASE2-DATE-1 `#863` and PERF-CLS-1 `#859` are A-3's items, not restated here. `#855` (Dependabot) is not ours.

### NEXT — OWNER, FAIR USE — IN THIS ORDER (none of these was run by the controller or a builder)
1. **Set `FAIR_USE_PAPER_SECRET` on Railway — early.** A long random string (e.g. `openssl rand -base64 48`); server-only, never on Vercel. Rotating it invalidates outstanding passes (at most 24 h of re-mints). **Until it is set, paper grades are metered per question** (`trialChecks += N` instead of 1 paper) — nothing is refused while dark, but `would_refuse.trial_checks` and `/api/usage/me` `checksLeftToday` read off (`[FU-FAIR-USE-DARK-COUNTS-PAPERS-PER-QUESTION]`) *(subagent-reported)*. An owner live-verify of the paper round trip is owed once the secret is set (CLAUDE.md §6).
2. **Capture the owed signed-in page-level screenshots** on a preview (`[FU-FAIR-USE-UI-PREVIEW-SHOTS]`): signed in, with `page.route("**/api/usage/me")` interception, at 375 and 1280, each with `enforced:true` and again with `enforced:false` — UI1 trial and premium (the QP confirm step after a refusal, C&I single / whole paper, the chapter test / full mock upload panel, the worksheet grade panel); UI2 (the QP confirm step with 3 answers and 2 checks left, and a C&I whole paper); UI3 (chapter test / mock start and the worksheet Generate button with the allowance at 0); UI4 trial and premium (the `/me` card). The full list is in `report-fair-use-ui-1-2026-09-28.md` (D6) *(subagent-reported)*.
3. **Decide `[FU-FAIR-USE-MINT-NO-REFUND]`** (a minted-but-never-graded trial paper stays spent — spec-literal; controller recommendation: refund if no grade lands within 24 h, before ENFORCE) **and fix `[FU-FAIR-USE-SOLUTIONCHECKER-PANEL]`** (SolutionChecker on Topic Hub / HPQ would show the generic error on a refusal, not the panel).
4. **Only then set `FAIR_USE_ENFORCE=1` (exactly `1`) on Railway.** That single switch lights every FAIR-USE-UI-1 piece via `/api/usage/me` `enforced:true`; no Vercel / VITE variable is involved. Enforcing without the secret would count every paper per question and refuse a trial chapter test (5 checks/day) *(subagent-reported)*.

### NEXT — OWNER, PAYMENTS
5. **PAYCOPY-1 removed the copy blocker** (`[FU-PRICING-COPY-WHEN-PAYMENTS-ON]` closed by `#858`). The copy turns on together with the P7 buy area when `VITE_PAYMENTS_ENABLED=1` — no separate switch *(subagent-reported)*.
6. **The wave B-2 RAZORPAY-1 owner test is still owed before production payments:** Railway `PAYMENTS_ENABLED=1`, Vercel **Preview-only** `VITE_PAYMENTS_ENABLED=1`, a test-card pass on a preview, confirm premium + `passEnd` (detail in the WAVE B-2 block below). Live keys and switching production on are the owner's call.

### Still owed from earlier waves
7. **The wave B-1 owner steps** (the rules mutation proof → `deploy:firestore-rules` → `PASS_ADMIN_SECRET` on Railway → METER-1 live-verify; rulings `[FU-PASS-TRIAL-AFTER-EXPIRY]` and admin-tool Gemini spend; the wave B-1 final audit) and the **wave B-2** live-verify of FAIR-USE-1 and owner call `[FU-FAIR-USE-TRIAL-COUNT-ON-UNREADABLE]`. This docs lane did not re-check whether any of them has since been done.

## ★★★ 2026-09-28 — WAVE A-3 (CONTROLLER A) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-2 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner items, nor the WAVE A-2 or WAVE B-1 blocks' owner items, which stand unchanged.)*

**TRUNK IS `cfe8800107fdaf29eb2ed1a7aafdfbc62621b801`**, measured 2026-09-28 (`git fetch origin` + `git rev-parse origin/base/approved-thru-437`):
- `cfe88001` = `#860` (FAIR-USE-2 — Controller B3; covered by B3's handoff)
- `42733aa6` = `#858` (PAYCOPY-1 — Controller B3; covered by B3's handoff)
- `15ae5047` = `#856` (BOARD-DATE-1: one board date everywhere — 17 Feb on client, `/api/cbse-exam-date` fallback and pass pricing) — **this wave**
- `7152ef06` = `#854` (docs: wave B-2)

Open at the time of writing, besides this docs PR: `#857` SEARCHPING-2 (HELD on lane-overlap vs `#855`), `#859` PERF-CLS-1 (draft, STOPPED on `sitemap.xml`), `#855` Dependabot (not ours).

### NEXT — OWNER (none of these was run by the controller or a builder)
1. **PERF-CLS-1 `#859` — decide `lazytopper/public/sitemap.xml`.** CI fails only because the capture artifact is `prerendered/**` **plus** `public/sitemap.xml`, and the spec §1 allowlist named only the first. The change is ONE generated line (`<lastmod>` of `https://www.lazytopper.com/app/`, 2026-09-27 → 2026-09-28) from the PR's own CI artifact `prerendered-859`. Controller recommendation: **ALLOW**. The exact commit command is in `report-perf-cls-1-2026-09-28.md`. After that: merge trunk in, re-download the artifact (the lastmod date will move again), CI green, and roll out **ALONE** per OR-LIVE.
2. **SEARCHPING-2 `#857` — unblock lane-overlap.** Merge or close Dependabot `#855` (or merge `#857` first and let Dependabot rebase). Then `#857` merges trunk in (no rebase) and re-runs lane-overlap. Its post-merge proof is the first search-ping run log: `release … is live on www`, then `IndexNow — POST … HTTP 200` or `changed=0` *(subagent-reported)*.
3. **`[FU-PHASE2-DATE-STALE]` — owner ruling** on the phase-2 date. `CBSE_PHASE2_DATE` / `CBSE_PHASE2_END` / `predictCbsePhase2Date()` still return `2026-05-15` / `2026-06-01` (past); the dashboard and onboarding phase-2 row show 15 May 2026 *(subagent-reported)*. Controller recommendation: 15 May of the predicted board year, as a small follow-up lane.
4. **`[FU-PERF-CLS-HERO-SUB-CH-WRAP]` — owner call:** widen the `Welcome.tsx` grant (one `max-width` line) for a PERF-CLS-2 lane? Controller recommendation: yes.
5. **Live-verify BOARD-DATE-1** (CLAUDE.md §6, a live round trip): signed in, the dashboard and the landing countdown both show 17 Feb 2027. The builder proved the server route on www and the landing page's 200; the client-rendered countdown text is not in the static HTML, so it was not read *(subagent-reported)*.
6. **The WAVE B-2, A-2 and B-1 owner steps still stand** (the blocks below). This lane did not re-check whether any has since been done.

## ★★★ 2026-09-27 — WAVE B-2 (MONEY) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-2 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner items (the FREECHECK-2 and BUGFIX-1 live-verifies), nor the WAVE B-1 (MONEY) block's owner items, which stand unchanged.)*

**TRUNK IS `fecbbe08fd4ae370814b38f139e861a6601f2453`**, measured 2026-09-28 (`git ls-remote origin refs/heads/base/approved-thru-437`):
- `fecbbe08` = `#853` (RAZORPAY-1: students can buy a pass through Razorpay, dark behind two switches)
- `4984655e` = `#852` (FAIR-USE-1: fair limits on grading, enforced on the server (dark); premium never shed)
- `2d581e88` = `#851` (docs: wave A-2)

Open at the time of writing: none besides this docs PR. RAZORPAY-1 rolls out alone (OR-LIVE); its rollout result is recorded in the `CURRENT_STATE.md` block and the `SESSION_LOG.md` entry.

### NEXT — OWNER (none of these was run by the controller or a builder)
1. **`FAIR_USE_ENFORCE` — leave it UNSET** until FAIR-USE-2 ships the student-facing bars **and** `[FU-FAIR-USE-SURFACE-UNVERIFIABLE]` is decided (a caller can forge a paper surface and move a multi-question grade into a paper allowance). Then set `FAIR_USE_ENFORCE=1` (exactly `1`) on Railway to enforce. Optional tuning env (defaults are the spec's numbers): `FAIR_USE_TRIAL_CHECKS_PER_DAY`, `FAIR_USE_TRIAL_CHAPTER_TESTS_PER_DAY`, `FAIR_USE_TRIAL_MOCKS_PER_WEEK`, `FAIR_USE_TRIAL_WORKSHEETS_PER_WEEK`, `FAIR_USE_PREMIUM_WEEK_INR`, `FAIR_USE_PREMIUM_DAY_INR`, `FAIR_USE_PREMIUM_FIVE_HOUR_INR` *(subagent-reported)*.
2. **Live-verify FAIR-USE-1** (a live grading round trip, CLAUDE.md §6): one trial grade and one premium grade on production. While dark, both are served, and `/api/usage/me` returns the shape. Watch `fair_use.would_refuse.<rule>`, `fair_use.surface.<surface>`, `fair_use.tier_unknown`, `fair_use.ledger_unreadable` and `rate_limit.shed.vision.premium_exempt` via `/api/admin/token-telemetry` *(subagent-reported)*.
3. **RAZORPAY-1 spec §3 owner test** (a live money round trip; report the steps, the builder did not run them):
   - Razorpay dashboard (test mode) → webhook `https://www.lazytopper.com/api/pay/webhook`, event `payment.captured`;
   - Railway `PAYMENTS_ENABLED=1`;
   - Vercel **Preview-only** `VITE_PAYMENTS_ENABLED=1`;
   - buy a month pass with a test card on a preview;
   - confirm premium + `passEnd`.
   - Env the code reads: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `PAYMENTS_ENABLED` (server), `VITE_PAYMENTS_ENABLED` (client build); optional `LT_CAP_PAYMENTS_SOFT` / `LT_CAP_PAYMENTS_HARD` *(subagent-reported)*. Live keys and switching production on are the owner's call, with the CA.
4. **`[FU-PRICING-COPY-WHEN-PAYMENTS-ON]` BEFORE production payments:** three pricing-page strings outside the P7 block (the subtitle, the FAQ "Can I pay here?", the fine print) go stale when `VITE_PAYMENTS_ENABLED=1`. Reword them (flag-gated) before switching production on — an owner copy call.
5. **The wave B-1 owner steps are still owed** (the B-1 block below): the rules mutation proof → `deploy:firestore-rules` → `PASS_ADMIN_SECRET` on Railway → METER-1 live-verify; rulings `[FU-PASS-TRIAL-AFTER-EXPIRY]` and admin-tool Gemini spend; the wave B-1 final audit. This lane did not re-check whether any of them has since been done.
6. **Owner call:** `[FU-FAIR-USE-TRIAL-COUNT-ON-UNREADABLE]` — should an unreadable scan (200 `{ok:false}`) refund the trial checks it spent?
7. **Next in the money arc:** FAIR-USE-2 (the student-facing bars; it should poll `/api/usage/me` sparingly — `[FU-FAIR-USE-USAGE-ME-RATE]`).

## ★★★ 2026-09-27 — WAVE A-2 (REACH & POLISH) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE A-1 BLOCK BELOW ON TRUNK SHA, AND ITEM 2 OF IT (the hub overview it asks you to live-verify is gone)
*(It does not supersede that block's other owner items — Search Console live test, optional `GSC_SERVICE_ACCOUNT`, the `__shell.html` pairing — which stand unchanged.)*

**TRUNK IS `754d5af3965dd0b10fc98e4b4631eff452e4de51`**, measured 2026-09-27 (`git ls-remote origin base/approved-thru-437`):
- `754d5af3` = `#850` (BUGFIX-1: "Try again" grades again; errors speak to students)
- `f2f01b97` = `#849` (FREECHECK-2: the free check's known gaps closed)
- `1cad7818` = `#848` (HUB-REVERT-1: "Chapter at a glance" removed from the topic hubs)
- `bef955e6` = `#847` (docs: wave A-1)

### NEXT — OWNER
1. **Live-verify FREECHECK-2** (live free check; auth round trip + persistence): a signed-out free check → sign in via the **Pricing detour** → the result is saved; and an **offline save on a phone** (offline message, then saved once back online).
2. **Live-verify BUGFIX-1** (persistence): make a Practice batch grading fail, then tap "Grade my N answers" → it grades and the session record is written. Also check the sign-in copy on a batch failure.
3. Optionally eyeball one topic hub on mobile. The production check already passed *(subagent-reported)*.
4. Optional follow-up: `[FU-FREECHECK-DETECT-SIGNIN-COPY]`.

## ★★★ 2026-09-27 — WAVE A-1 (REACH & POLISH) CLOSED (docs) — THIS BLOCK SUPERSEDES THE WAVE B-1 (MONEY) BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner items, which stand unchanged.)*

**TRUNK IS `bdc3371d79339a64ddbc93493aa1b12ee74a56e2`**, measured 2026-09-27 (`git ls-remote origin base/approved-thru-437`):
- `bdc3371d` = `#846` (COPY-2: "passes, not subscriptions" finished)
- `e6349799` = `#845` (SEO-HUB-1: Chapter-at-a-glance on every topic hub)
- `0a4895b7` = `#844` (SEO-FRESH-1: honest sitemap dates, landing capture on a clean SPA shell, IndexNow + GSC ping)
- `0f88754e` = `#843` (docs: wave B-1)

### NEXT — OWNER
1. **Search Console:** re-run the live test on two `/app/topic-hub/*` URLs (the Soft-404 ones) and on `/app/`. Expect the hub to read as a page and `/app/` to carry the landing `<h1>`.
2. **Live-verify one topic hub** on production at desktop and mobile width (SEO-HUB-1 is page-visible; its preview was not owner-eyeballed before merge).
3. **Optional — switch on Google resubmission (F5):** add secret `GSC_SERVICE_ACCOUNT` (+ `vars.GSC_SITE_URL` if the property is not `https://www.lazytopper.com/`). Until then search-ping logs a notice and succeeds.
4. Keep the `vercel.json` catch-all → `/app/__shell.html` pairing with `applyPrerendered.ts` intact: pointing the catch-all back at `/app/index.html` would pre-paint landing text on every unlisted route.
5. Optional follow-ups: `[FU-SEARCHPING-SKIPPED-DEPLOY-GAP]`, `[FU-WELCOME-STALE-PRERENDER-COMMENT]`, `[FU-NOTES-FORMULA-TEXTBF-RAW]` (UNVERIFIED), `[FU-HUB-HIDDEN-TEXT-WEIGHT]`, `[FU-COPY2-OFFERSTRIP-NOTE-CSS]`, `[FU-COPY2-SITEMAP-COMMENT]`, `[FU-COPY2-REFUNDS-COMMENTS]`.

## ★★★ 2026-09-27 — WAVE B-1 (MONEY) CLOSED (docs) — THIS BLOCK SUPERSEDES THE CHUNK-RESILIENCE-1 BLOCK BELOW ON TRUNK SHA, AND ITEM 2 OF THE PRICING-TB-1 OR-P6 + OR-P7 BLOCK (STORED-RATE-1 is DONE; the Razorpay go-live is still open)
*(It does not supersede the CHUNK-RESILIENCE-1 owner items (the Search Console live test during a deploy; keeping Skew Protection on) or the pricing live-verify, which stand unchanged.)*

**TRUNK IS `91d7d1a8cc277f30dada44d1caed0a85aa264daf`**, measured 2026-09-27 (`git ls-remote`):
- `91d7d1a8` = `#842` (METER-1: record what each student's AI use costs, records only)
- `ceb93c81` = `#841` (STORED-RATE-1: a student's pass is stored, priced, dated and unforgeable)
- `afa770b7` = `#840` (docs: CHUNK-RESILIENCE-1)

Open at the time of writing: none besides this docs PR.

### NEXT — OWNER (in this order)
1. **Rules mutation proof, BEFORE deploying the rules** (`[FU-STORED-RATE-RULES-MUTATION-PROOF]`): on a machine with Java, remove the two `&& create/updateChangesNoPassField()` clauses from the `subscriptions` block, run `pnpm run test:firestore-rules`, confirm §15/§16 go red, then restore.
2. **`pnpm run deploy:firestore-rules`**. Merging `#841` did not deploy them: until this runs, a client can still write pass fields to its own subscription doc. The server ignores a forged `passEnd` on a free doc *(R6 test, subagent-reported)*.
3. **Set `PASS_ADMIN_SECRET` on Railway**; the grant route returns 503 until then. Optional: `LT_USD_INR` (default 88).
4. **Live-verify METER-1**: make one signed-in paid call, then confirm that `usageLedger/{uid}/days/<today IST>` holds `calls`, `promptTokens`, `outputTokens`, `thoughtsTokens` and `costMicroInr`, and that latency is unchanged.
5. **Rulings owed:**
   - `[FU-PASS-TRIAL-AFTER-EXPIRY]`: may a student whose pass expired, and who never trialled, start the 7-day trial? Today they can.
   - Admin-tool Gemini spend: METER-1 does not meter it (paid endpoints only). Confirm, or ask for a separate admin ledger.
6. **The wave's ONE final audit** covers `#841` + `#842`: `Desktop\diff\audit-request-wave-b1-final-2026-09-27.md`.
7. **Next in the money arc:** FAIR-USE-1 (wave B-2) reads the `usageLedger`. The Razorpay go-live calls `grantPass` directly.

## ★★★ 2026-09-27 — CHUNK-RESILIENCE-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE PRICING-TB-1 OR-P6 + OR-P7 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner items — the pricing live-verify, STORED-RATE-1 / Razorpay against passes, the optional copy lane — which stand unchanged.)*

**TRUNK IS `b031caaca0c0ba005df149fe22fe06c7887b2e98`**, measured 2026-09-27 (`git fetch`, `origin/base/approved-thru-437`):
- `b031caac` = `#839` (CHUNK-RESILIENCE-1: pin assets to the page's deployment + retry a failed route chunk)
- `a86130c2` = `#826` (dependabot, npm minor-and-patch group)
- `ef6385e4` = `#832` (docs: PRICING-TB-1 OR-P6 + OR-P7)

### NEXT — OWNER
1. **Search Console:** re-run the Google live test on `/app/notes/real-numbers` (and the other Soft-404 URLs) **while a deploy is in flight**. That is the condition that failed before; a pass with no deploy in flight proves nothing new.
2. **Keep Vercel Skew Protection ON** (with a max age) and the System Environment Variables exposed. `middleware.ts` fails open without `VERCEL_DEPLOYMENT_ID` (no cookie is set), so turning either off silently removes the pin.
3. Optional follow-ups: `[FU-PROD-HONOURS-PREVIEW-VDPL]` (platform, report-only), `[FU-PREVIEW-ENTRY-HASH-DRIFT]` (UNVERIFIED), `[FU-LAZY-OUTSIDE-APP-UNWRAPPED]` (one site, `ConceptSpine.tsx:16`).

## ★★★ 2026-09-26 — PRICING-TB-1 OR-P6 + OR-P7 CLOSED (docs) — THIS BLOCK SUPERSEDES THE PRICING-TB-1 BLOCK BELOW ON TRUNK SHA AND ON ITS ITEM 2
*(Item 2 of the block below, "Rule on `[FU-PRICING-MODEL-2026-09]` vs PRICING-TB-1", is DONE: OR-P6. Its item 1 (the live-verify) and the CBSE-AUTO-1 sequence are unchanged.)*

**TRUNK IS `759b9d692e85154ecef83a391db90154d3889e73`**, measured 2026-09-26 (`git ls-remote`):
- `759b9d69` = `#831` (OR-P7: passes, not subscriptions — FAQ, refund, terms, heads, landing card)
- `3417f2a0` = `#830` (OR-P6: "for a month", Month Pass, the OfferStrip line)
- `110509a0` = `#829` (docs: PRICING-TB-1 handoff)

Open at the time of writing: `#818`, `#819`, `#826` — dependabot only.

### NEXT — OWNER
1. **Live-verify** (it extends the PRICING-TB-1 item below), on a phone and a laptop:
   - `/app/pricing` reads "₹599 for a month" with ~~₹999~~ and has no "/month";
   - the sign-in strip reads "Founding member: ₹599 for a month ~~₹999~~, locked for every pass you buy. First 200 students.";
   - the landing price card reads "for a month" and does not wrap;
   - `/legal/refund` has a "Month Pass" section and no "charged after cancelling";
   - `/legal/terms` has the passes sentence.
2. **Spec STORED-RATE-1 and the Razorpay go-live against one-time passes** (OR-P6). Auto-renew is `[FU-AUTO-RENEW-LATER]`.
3. Optional copy lane: `[FU-PASSES-TERMS-HEADING]`, `[FU-PASSES-MANAGE-SUBSCRIPTION-MENU]`, `[FU-PASSES-TERMS-HEAD]`, `[FU-OR-P6-OFFERSTRIP-LOCK-DUPLICATE]`, `[FU-REFUND-LABEL-PARITY]`.

## ★★★ 2026-09-26 — PRICING-TB-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE CBSE-AUTO-1 BLOCK BELOW ON TRUNK SHA ONLY
*(It does not supersede that block's owner sequence (the CBSE final audit, the dry run, `CBSE_MIRROR_LIVE`) or any open follow-up recorded below.)*

**TRUNK IS `81973143563aecad9dd35d92c3526f9c04c6cd4a`**, measured 2026-09-26 (`git ls-remote`):
- `81973143` = `#828` (PRICING-TB-1 OR-P5: the refund page's title, description and tab label)
- `8ccd63ca` = `#827` (PRICING-TB-1: monthly + till-boards pricing, the no-refund policy, no "unlimited")
- `49ac1ae8` = `#825` (docs: CBSE-AUTO-1 handoff)

Open at the time of writing: `#818`, `#819`, `#826` — dependabot only.

### NEXT — OWNER
1. **Live-verify PRICING-TB-1 (spec §4)** on a phone and a laptop:
   - `/app/pricing`: ~~₹999~~ **₹599 / month**; the till-boards card shows ~~₹2,995~~ **₹2,396**, "till your boards (Feb 2027)" and "save 20%" (in Sept 2026);
   - no ₹5,999, ₹8,999 or "save ₹1,189" anywhere, including the sign-in strip;
   - `/legal/refund` shows "Cancellation & Refund Policy" with the no-refund sections, and its tab reads "Cancellation & Refunds";
   - the mock and practice upgrade prompts say "Premium", not "unlimited".
2. **Rule on `[FU-PRICING-MODEL-2026-09]` vs PRICING-TB-1.** They disagree on the prices, on the till-boards month count, on the "/ month" slash and on recurring vs one-time. This lane shipped the 2026-09-26 spec; the 2026-09-20 ruling was not withdrawn in writing. See `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
3. The CBSE-AUTO-1 sequence below is unchanged.

## ★★★ 2026-09-26 — CBSE-AUTO-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE FREE-CHECK-1 BLOCK BELOW ON TRUNK SHA AND ON THE NEXT STEP
*(It does not supersede any open follow-up recorded below, and it leaves the owner sequence of 2026-09-25 below unchanged.)*

**TRUNK IS `d74db872c7f20952b3d12802480f3b890e5fca29`**, measured 2026-09-26 (`git ls-remote`):
- `d74db872` = `#824` (CBSE-AUTO-1: the self-updating CBSE page, the Storage mirror and the Home banner — dark)
- `1aea52c4` = `#823` (docs: FREE-CHECK-1 handoff)
- `f30f9898` = `#822` (FREE-CHECK-1b, page)

Open at the time of writing: `#810`, `#818`, `#819` — dependabot only.

**Where we are:**
- FREE-CHECK-1 is **LIVE**: both flags were switched ON on 2026-09-26 after the §5 live-verify passed.
- CBSE-AUTO-1 (`#824`) was **merged before its final audit** (owner ruling OR-C1), and it is dark until the owner sets `CBSE_MIRROR_LIVE=1`.

### NEXT — OWNER
1. **Read the final audit request** for CBSE-AUTO-1. The controller writes it after this docs PR: `Desktop\diff\audit-request-cbse-auto-1-final-2026-09-26.md`, covering `1aea52c4..trunk`.
   - A final **HOLD** is fixed as a **follow-up PR**.
   - Nothing writes to Storage before AUDIT PASS **and** `CBSE_MIRROR_LIVE=1`.
2. **On AUDIT PASS**, do these in order:
   1. Actions → `cbse-mirror` → Run workflow with `dry_run: true`, and read the plan.
   2. Set the repository variable `CBSE_MIRROR_LIVE=1`.
   3. Run with `dry_run: false`.
3. **Spec §5 live-verify**, after the first real run:
   - `/cbse/class-10` rows read "Download", and a tap downloads the file on **a phone and a laptop**;
   - circulars show a recent "checked" date, and Storage `cbse/` holds `files/` and `manifest.json`;
   - Home shows the banner only if an important circular exists, dismissing it hides it, and **the dismissal persists across a reload**.
4. **Confirm the two FREE-CHECK-1 items that are still PENDING** (they are not recorded as passed):
   - (a) the shared-device retest;
   - (b) the `free_check_signup` / `free_check_trial_start` analytics events.

## ★★★ 2026-09-26 — FREE-CHECK-1 CLOSED (docs) — THIS BLOCK SUPERSEDES THE BANNER BELOW ON TRUNK SHA AND ON THE OWNER SEQUENCE
*(It does not supersede any open follow-up recorded below.)*

**TRUNK IS `f30f9898bed86fc9d0a592e928fb8c8bdf3a4314`**, measured 2026-09-26:
- `f30f9898` = `#822` (FREE-CHECK-1b, page)
- `39bae5f1` = `#821` (FREE-CHECK-1a, server)
- `e1c0ac47` = `#820` (docs: LANDING-MARK-FADE-1 handoff)

Open at the time of writing: `#810`, `#818`, `#819` — dependabot only.

**Status of item 1:** 1a and 1b are MERGED and dark, and this is the docs PR. **The next step is the OWNER'S:**
1. run the spec §5 live-verify, plus U5 (the production limiter env and Railway replica count) and U7 (Google sign-in inside in-app webviews);
2. then flip `FREE_CHECK_ENABLED` (Railway) and `VITE_FREE_CHECK_ENABLED` (Vercel).

### OWNER SEQUENCE — replaced 2026-09-25 (owner payload, pasted verbatim)

1. FREE-CHECK-1 (1a server → 1b page → docs), dark behind `FREE_CHECK_ENABLED`; owner flips it after live-verify.
2. Sitemap + URL resubmit to Google Search Console and Bing (owner) — after the free check is live.
3. FAIR-USE-1 — paying students never paused; trial limits; premium spend metering with 5-hour/day/week bars.
4. STORED-RATE-1 — store the earned rate + offer key on the account before Razorpay takes money.
5. Razorpay go-live (with the owner's CA).
6. TOPUP-1 — extra-marking packs.
7. PARENT-CONSENT-1 — verifiable parental consent at sign-up (see ruling). Watch date: 13 Nov 2026.
∥ CBSE-PAGE Lane B — runs in parallel (file-disjoint). **UNBLOCKED:** `FIREBASE_SERVICE_ACCOUNT` exists (2026-09-25).
∥ CBSE-BANNER-1 — after Lane B.

```
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `bc11e8008d613d2afd2af2c99cf355a6be1e5ce9`, MEASURED 2026-09-24.
   bc11e800 = #817 (LANDING-MARK-FADE-1) - THIS handoff
   bdc4f513 = #816 (docs: LANDING-FOLLOWUP-1 handoff)
   Re-derived with `git log --oneline bdc4f513..origin/base/approved-thru-437`.

★★★ NEXT: THE OWNER'S SEQUENCE (2026-09-21) IS UNCHANGED. Item 0 is now DONE:
   0. LANDING-MARK-FADE-1 - DONE, #817, merged bc11e800 and live on
      lazytopper.com. The fingerprint is bright wherever the right half is
      empty and faint only behind the two full-width card rows.
   1. FREE-CHECK-1 - next product lane. It is what makes the landing's
      "Check my answer" true ([FU-LANDING-CTA-HONESTY], still OPEN).
      Its premise changed with #812 - read the UID-HEADER-CLOSE-1 banner below.
   2. Resubmit the sitemap + Request Indexing on the URLs (owner, Search Console).
   3. STORED-RATE-1.
   OPEN at the time of writing: #810, #818, #819 - dependabot only.

★★★ LANDING-MARK-FADE-1: MEASURE THE RENDERED TEXT, NOT THE ELEMENT'S BOX.
   This is the one thing from the lane that generalises beyond the landing.
   A block element spans its container whether or not its text does. At 1440,
   "5 months" has a getBoundingClientRect() reaching x=1200 while its text
   ends at x=656. The lane's whole job was "fade the mark only where content
   is behind it" - and fading on element boxes would have faded it behind
   EVERY paragraph on the page, the exact opposite of the ruling.
   Any rule about what sits "behind", "beside" or "under" something must be
   measured with Range client rects, or against a container whose RENDERED
   extent genuinely is full-width (here: the two card rows). The same note
   was carried forward from #815; #817 is the lane that depended on it.
   (Minor: the in-code comment in Welcome.tsx cites x=633 for this figure
   where the lane report, the commit message and the PR body cite x=656.
   The measurement table in CURRENT_STATE is the record.)

★★ NEW, PRE-EXISTING: [FU-LANDING-FONT-SWAP-CLS]. Mobile CLS on the landing
   measures 0.027 to 0.144 across repeated loads, some loads over Google's
   0.1 threshold, on production as well as the preview. It is NOT caused by
   #817 (the mark itself contributes 0 layout-shift entries). It is a
   candidate for the mobile-performance work: mobile Performance is 60 and
   the landing is the page search results show.

★★ DATED: [FU-EXAM-WINDOW-PARAGRAPH] is DUE 17 FEB 2027. From 18 Feb the landing
   says "Your boards are on. / Best of luck." but the paragraph under it still
   says "fix it now, not in the exam hall". Fix the copy before the window opens.

(SUPERSEDED 2026-09-24, kept verbatim per standing rule 3)
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `07073d9f815873fdccf81a6917095b8482198341`, MEASURED 2026-09-21.
   07073d9f = #815 (LANDING-FOLLOWUP-1) - THIS handoff
   719186e4 = #814 (docs: UID-HEADER-CLOSE-1 handoff)
   Re-derived with `git log --oneline 719186e4..origin/base/approved-thru-437`.

★★★ NEXT: THE OWNER'S SEQUENCE (2026-09-21). It SUPERSEDES the 2026-09-20
   "FREE-CHECK-1 and STORED-RATE in parallel" ruling:
   0. LANDING-MARK-FADE-1 - in flight, approved. It lands right after this
      docs PR. The fingerprint is bright wherever the right half is empty and
      fades only behind the two full-width card rows.
   1. FREE-CHECK-1 - next product lane. It is what makes the landing's
      "Check my answer" true ([FU-LANDING-CTA-HONESTY], still OPEN).
      Its premise changed with #812 - read the UID-HEADER-CLOSE-1 banner below.
   2. Resubmit the sitemap + Request Indexing on the URLs (owner, Search Console).
   3. STORED-RATE-1.
   OPEN at the time of writing: #810 dependabot only.

★★ DATED: [FU-EXAM-WINDOW-PARAGRAPH] is DUE 17 FEB 2027. From 18 Feb the landing
   says "Your boards are on. / Best of luck." but the paragraph under it still
   says "fix it now, not in the exam hall". Fix the copy before the window opens.

★★ LANDING-FOLLOWUP-1: THREE THINGS TO CARRY FORWARD.

   1. A FOLDER-SCOPED TEST RUN CANNOT SEE A REPO-WIDE GUARD.
      `vitest run src/pages/Welcome` was green. The full `vitest run src` was
      red: gradingLimits.guard.test.ts forbids vi.mock of anything under
      src/config, and a new test mocked config/pricing. Run the FULL suite
      before any commit that adds a mock. Pass config state as a prop.

   2. A PREMISE GATE PASS IS NOT A LINE CHECK.
      P10 cited Welcome.tsx:476; the anchor was at :478. The gate's anchor
      tolerance passed it. Read every cited line yourself.

   3. MEASURE RENDERED TEXT, NOT ELEMENT BOXES.
      "5 months" has a box reaching x=1200 at 1440 and text ending at x=656.
      Any rule about what sits "behind" or "beside" something must use Range
      client rects, or the full-width card rows - never getBoundingClientRect
      of a block.

(SUPERSEDED 2026-09-21, kept verbatim per standing rule 3)
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `c800e5426fd5db2aa5d7ee56cd697f27b7ca2eb2`, MEASURED 2026-09-21.
   c800e542 = #813 (docs: ANALYTICS-1 handoff)
   3b011bc7 = #812 (UID-HEADER-CLOSE-1) - THIS handoff
   19ab44d0 = #811 (ANALYTICS-1)
   Re-derived with `git log --oneline 19ab44d0..origin/base/approved-thru-437`.

★★★ NEXT: THE ORDER BELOW STILL GOVERNS - with ONE item promoted:
   [FU-QP-RETRY-BUTTON-DEAD] is MORE URGENT than the copy gap. It is on
   trunk, and it hits EVERY Quick Practice grading failure, not a rare one.
   OPEN at the time of writing: #810 dependabot only.

★★★ FREE-CHECK-1'S PREMISE CHANGED. READ BEFORE SCOPING IT.
   FREE-CHECK-SCOUT wrote: "a free check narrows and supervises an OPEN
   hole; it does not open a new one." THAT WAS TRUE AT 65a4a67c AND IS
   FALSE NOW. #812 closed the typed-uid path on every GATED route. A free
   check would now OPEN a supervised path where none exists - so it owes
   its own abuse bound, and cannot borrow the argument "it is already open".
   Still open: a token that fails to verify (P2, deliberate), and the
   limiter's trust in the header ([FU-LIMITER-TRUSTS-UNVERIFIED-UID-HEADER]).

★★ UID-HEADER-CLOSE-1: THREE THINGS TO CARRY FORWARD.

   1. paidCallHeaders() NOW THROWS SignInAgainError. Any new paid call site
      must catch it and render err.message. Detect by err.name, never by
      instanceof. The "never throws" contract is gone at all 11 sites.

   2. A COUNTER WITH NO READER IS A FABRICATED MEASUREMENT.
      No entitlement.* counter had a reader: adminTelemetry.cjs iterates
      closed sets only, and entitlement.cjs:73/:104 claim otherwise. The
      old plan for this very fix said "watch fail_open.no_uid before
      closing" - a counter nobody could read. #812 gives ONE counter a
      reader; the rest are [FU-ENTITLEMENT-COUNTERS-NO-READER].

   3. A TRUNK MOVE MID-LANE IS SAFE ONLY WHEN PROVEN.
      #811 merged during the lane. Nine files were blob-compared at both
      SHAs (six lane files + rateLimiter, verifiedCaller, index.cjs), then
      `gh pr update-branch` (a merge commit - no rebase, no force) and a
      CI re-run. Owner precedent: this is allowed on a self-merge PR, with
      a ONE-LINE heads-up before running it. Never --admin.

(SUPERSEDED 2026-09-21, kept verbatim per standing rule 3)
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `3b011bc762660b9556a97ed5fd9addaa25fe15f3`, MEASURED 2026-09-21.
   3b011bc7 = #812 (UID-HEADER-CLOSE-1) - merged WHILE this handoff was
              being written; its own handoff is owed by ITS lane, and
              nothing about its content is asserted here.
   19ab44d0 = #811 (ANALYTICS-1)
   65a4a67c = #809 (docs: stored-rate design rulings)
   104a1504 = #808 (docs: PAY-1 scope rulings)
   2c99f260 = #807 (docs: LANDING-MERGE-1 handoff)
   6a892090 = #806 (LANDING-MERGE-1)
   ⚠ The banner below still reads 6a892090. #807-#809 were docs-only and
   added their NEXT sections without advancing it. Re-derived here with
   `git log --oneline 6a892090..origin/base/approved-thru-437`.

★★★ NEXT: UNCHANGED BY ANALYTICS-1. The order ruled below still governs:
   STORED-RATE and FREE-CHECK-1 in parallel, GST owner-owned.
   OPEN at the time of writing: #810 dependabot only.

   ★ FREE-CHECK-1 CAN NOW COUNT, BUT CANNOT JOIN. Page views and signups
   are countable separately; "did this visitor become an account?" is
   UNMEASURABLE BY RULING (no identifier - the users are minors).
   See [FU-ANALYTICS-CONVERSION-NEEDS-CONSENT]. Do not add identify().

★★★ ANALYTICS-1: FOUR CHECKS WOULD HAVE PASSED WHILE MEASURING NOTHING.
   READ THIS BEFORE ANY BROWSER CHECK, AND BEFORE REPORTING ANY GATE.

   1. A PLATFORM FEATURE CAN BE OFF UNDER A GREEN GATE SET.
      Web Analytics was not enabled on the Vercel project. Every static
      gate and all 8 CI checks passed on a build that recorded nothing,
      silently BY DESIGN (a missing vendor is the case the app must
      tolerate quietly). Only a curl against the preview showed it:
      /_vercel/insights/script.js -> 404.
      The CONTROL made it a diagnosis: /_vercel/speed-insights/script.js
      on the same domain -> 200. Same namespace served; that one feature
      off. Enabling adds the routes only on the NEXT deployment.

   2. VERCEL'S SCRIPT DROPS ANY USER AGENT CONTAINING "Headless".
      Read out of the served script:
        navigator.webdriver || navigator.userAgent.includes("Headless")
      Playwright's headless Chromium sends "HeadlessChrome", so the first
      network run sent ZERO views in EVERY configuration - the subject
      and both controls alike. A result that reads the same for the
      subject and every control is not a result.
      FOR ANY FUTURE BROWSER CHECK against analytics (or any vendor with
      a bot filter): --disable-blink-features=AutomationControlled PLUS
      an ordinary Chrome user agent, and ASSERT THE VENDOR IS RUNNING IN
      THAT SESSION (window.va replaced) before reading any result.

   3. A NEGATIVE ON AN EMPTY RUN PROVES NOTHING.
      "email in any payload: false" was true and meaningless: zero
      payloads were sent. A "returning login sends 0 events" control had
      never signed in. Quote every negative BESIDE A NON-ZERO COUNT for
      the same session; assert the login happened (same uid) before its
      "0" means anything.

   4. A PIPE HIDES THE EXIT CODE.
      `vitest run src 2>&1 | tail` printed exit 0 on a run with
      "Tests 7 failed | 2314 passed" - the pipeline returns TAIL's code.
      Capture it unpiped: `cmd > log 2>&1; echo EXIT=$?`, then read the
      COUNTS. The exit code lied; the counts did not.

★★ STANDING CONSTRAINT FROM ANALYTICS-1: any NEW ROUTE with a token, code
   or id in its PATH must be redacted in TWO places - `REDACTIONS` in
   src/analytics/analytics.ts AND the beforeSend regex in index.html.
   See [FU-ANALYTICS-NEW-CREDENTIAL-ROUTE]. The guard test cannot see a
   route that does not exist yet.

(SUPERSEDED 2026-09-21, kept verbatim per standing rule 3)
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `6a89209060e0e2efb831e47a5804ae9eb771c901`, MEASURED 2026-09-20.
   6a892090 = #806 (LANDING-MERGE-1)
   8198292d = #805 (docs handoff for CBSE-PAGE-1)
   f7bd1daf = #804 (CBSE-PAGE-1)
   290d2fe6 = #802 (WELCOME-FIGURES-1)
   2670c87d = #801 (ASSET-404-1)

★★★ NEXT: NOTHING STARTS. THE OWNER RULES ON GST, THEN SPECS THE
   STORED-RATE LANE. The PAY-1 scoping report is DELIVERED
   (Desktop/diff/report-pay1-pricing-scope-2026-09-20.md) and its rulings
   are on the board under 2026-09-20 - PAY-1 SCOPING REPORT.

   ORDER IS RULED, AND IT IS NOT THE OBVIOUS ONE:
     1. THE STORED-RATE FIELD, before any price change. It is the only
        item where DELAY DESTROYS INFORMATION - once FOUNDING_OFFER_OPEN
        flips with no stored rates, who earned the founding rate is not
        recoverable from anything. A price constant can be changed at any
        time; a lost cohort cannot be reconstructed.
     2. GST treatment - OWNER-OWNED, and it BLOCKS the displayed figure.
     3. Everything else (constants, copy, the dynamic term, the gateway).

   ⚠ DO NOT change a price constant first. It is the easy edit and it is
   the wrong one.

   TWO LANES RUN IN PARALLEL (owner ruling 2026-09-20):
     A. STORED-RATE  - entitlement storage. STEP ONE IS ONE FRESH
        POST /v1/orders AGAINST THE CURRENT RAILWAY SECRET: the recorded
        live call used keys "generated then rotated after being
        exercised", so it proves the PATH, not the CREDENTIAL.
     B. FREE-CHECK-1 - anonymous grading. Different surfaces, and it is on
        the LANDING'S CRITICAL PATH: the hero CTA cannot honestly say
        "Check my answer" until it exists. See [FU-LANDING-CTA-HONESTY].

   ⚠ A NEW RATE FIELD IS CLIENT-FORGEABLE BY DEFAULT. firestore.rules
   allowlists only tier and plan, so a rate field is writable from
   devtools. The field and purchasedRateNotForged() are ONE INDIVISIBLE
   CHANGE - this is the trialEndDate defect in a costlier place.

   ⚠ LANDING FOLLOW-UPS ARE A SEPARATE LANE. [FU-LANDING-BOARDS-ANCHOR]
   corrects what #806 shipped (anchor 2027-02-01 should be last year's
   board start rolled forward, 2027-02-17). The two agree TODAY and
   diverge in January, when the countdown matters most.

(SUPERSEDED 2026-09-20, kept verbatim per standing rule 3)
★★★ NEXT: PAY-1 SCOPING REPORT IS COMMISSIONED AND IS REPORT-ONLY.
   The owner issued a final pricing ruling on 2026-09-20 (one-time passes,
   NO recurring billing, a dynamic till-boards price, a stored earned rate).
   It CONTRADICTS the constants on trunk today. Read
   [FU-PRICING-MODEL-2026-09] in OPEN_QUESTIONS before touching any price.
   NO BRANCH, NO EDIT until that report is read.

★★★ THE LAST LANE SHIPPED TWO DEAD BRANCHES AND CAUGHT THEM. READ THIS.
   A banded function had two branches NO INPUT COULD REACH, and a table of
   expected values passed on both - every row asserts an input the author
   already believes reachable, so an unreachable branch is invisible to it.
   Assert BRANCH REACHABILITY: sweep the input domain, reduce each output to
   its shape, assert the SET of shapes. Applies to any banded or bucketed
   function - mark bands, tier thresholds, difficulty buckets, date ranges.

★★★ FOUR CHECKS IN THE LAST LANE PASSED WHILE MEASURING NOTHING. READ THIS FIRST.

   Each one looked thorough, and each failed for a different reason:
     - a link count on a page that had already REDIRECTED (it found the
       redirect target's own links and went green);
     - a source grep for `useIsDesktop` that matched THE COMMENT BANNING IT;
     - a "markup identical" verdict from a strip script that had CRASHED and
       written nothing - `cmp` on two empty files reports identical;
     - a deep-link scroll assertion on `window.scrollY`, which is STRUCTURALLY 0
       on a shell-wrapped route (the shell is height:100vh;overflow:hidden and
       the real scroller is an inner MAIN), with both target sections above the
       fold at 1440x900 anyway - two independent reasons it could not fail.

   THE THREE RULES THAT COVER THEM (D42, D43, and the standing rule):
     1. ASSERT YOU ARE ON THE PAGE before asserting anything about the page -
        landed URL == requested path, and match the surface's OWN text. A
        redirect, an error boundary and an auth gate all return a real DOM.
     2. PROVE BOTH SIDES OF A COMPARISON ARE NON-EMPTY before reporting a match.
        Print the lengths next to the verdict.
     3. AN ASSERTION THAT CANNOT VARY ON THE SURFACE UNDER TEST IS NOT A CHECK.
        Use a differential: the same page with and without the thing you changed.

★★ NOTHING CLOCK-DERIVED MAY SHIP IN A PRERENDERED PAGE (D44).
   `seo:capture` renders in a REAL headless browser, so a clock read is BAKED
   into the committed artifact and served until the next capture. It made CI red
   on nothing (local 151 vs CI 152, one line, one file). `useEffect` does NOT
   help - the effect runs before the snapshot. `Intl.DateTimeFormat` is unsafe
   for the same class of reason: it resolves against the capturing machine's ICU
   data. Use a literal.

★★ THE DESKTOP SHELL *IS* IN THE PRERENDERED BODY.
   `isDesktopShellRoute` gates on hasSession ONLY for "/", and the capture runs
   signed-out AT 1280x900 - so shell-classifying a route changes its committed
   fragment. `exam-trends.html` has shipped the sidebar all along.
   ⚠ Grepping fragments for `lt-shell` / `DesktopShell` / `sidebar` is a FALSE
     NEGATIVE - the shell is INLINE-STYLED. Read the first bytes instead.

   CLAUDE.md §6 IN FULL, THEN ANYTHING A SPEC ADDS ON TOP. Two matrices, different:
       cd scripts     && pnpm run test:matrix:all     # root guard matrix
       cd lazytopper  && pnpm run test:matrix:all     # ops matrix (35-link && chain)
   Read the counts FROM THE RUN. Root is 211/31 today and it grows.

⚠ AUTH-GATED SURFACES CANNOT BE PROBED SIGNED OUT. /chapter-test/* and
   /full-mock/* redirect to /app/welcome. There is no third option besides a test
   credential or owner live-verify. [FU-AUTH-GATED-SURFACES-NEED-A-CREDENTIAL]

⚠ BEFORE YOU SCREENSHOT THE LANDING PAGE AT MOBILE WIDTH: Welcome.tsx does NOT
   render below 1024px. App.tsx:850 serves MobileWelcome instead. A 390px capture
   of "the landing page" is a different component. Use 1024px as the narrow case.
```

```
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY OPEN FOLLOW-UP RECORDED BELOW.

TRUNK IS `290d2fe6f49945810fe65598ca22628c0951c19f`, MEASURED 2026-09-18.
   290d2fe6 = #802 (WELCOME-FIGURES-1)
   2670c87d = #801 (ASSET-404-1)
   12cc1dd4 = #800 (CBQ-TAB-1 docs)

★★★ A GREEN GATE SET PROVED NOTHING IN THIS WAVE. READ THIS FIRST.

   ASSET-404-1's first commit passed tsc, BOTH matrices, the build, the verifier
   and EVERY CI CHECK - and the Vercel preview for that exact commit still
   returned 200 text/html. The fix changed nothing. Only the preview curl found it.

   A VERCEL SELF-REWRITE IS A SILENT NO-OP. Vercel does NOT stop at the first
   matching rewrite when the destination has no file - it rewrites the path and
   CONTINUES through the remaining rules, handing the path back to the catch-all.
   A rewrite meant to 404 needs a DEAD-END destination: matched by no rewrite,
   served by no file. Guard the MECHANISM, never the string.

   THE STANDING LESSON: for any change whose effect is a PLATFORM behaviour
   (headers, rewrites, redirects, caching, MIME), the preview IS the gate. The
   local set cannot see it. Run the acceptance curl against the preview of the
   exact commit, with production as the control, BEFORE reporting done.

   CLAUDE.md §6 IN FULL, THEN ANYTHING A SPEC ADDS ON TOP. Two matrices, different:
       cd scripts     && pnpm run test:matrix:all     # root guard matrix
       cd lazytopper  && pnpm run test:matrix:all     # ops matrix (35-link && chain)
   Read the counts FROM THE RUN. Root is 211/31 today and it grows.
   ⚠ The ops matrix is a 35-link chain - grepping `^#` catches only the LAST
     link's TAP block. Sum them, or you will report "8 tests" for a 537-test run.

⚠ BEFORE YOU SCREENSHOT THE LANDING PAGE AT MOBILE WIDTH: Welcome.tsx does NOT
   render below 1024px. App.tsx:850 serves MobileWelcome instead. A 390px capture
   of "the landing page" is a different component. Use 1024px as the narrow case.
```

```
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON TRUNK SHA AND ON THE GATE SET.
   IT DOES NOT SUPERSEDE ANY BANNER BELOW ON AUTH-GATE-MOVE-1'S OPEN FOLLOW-UPS,
   WHICH ALL REMAIN OPEN AND UNCHANGED.

TRUNK IS `ce22b54a55053f4bf63711cd48cde0c211d53396`, MEASURED 2026-09-18.
   ce22b54a = #799 (CBQ-TAB-1).

★★★ READ THIS BEFORE YOU RUN A SINGLE GATE — IT COST #799 A RED CI RUN.

   A SPEC'S §3 GATE LIST IS A CONVENIENCE. IT IS NEVER A SUBSTITUTE FOR CLAUDE.md §6.

   CBQ-TAB-1's spec §3 omitted BOTH `test:matrix:all` suites. The lane ran §3's
   list, every named gate passed, it reported PASS and pushed - and CI went red on
   a real `topickey` Guard B violation. Owner-ruled the LANE's error, not the
   spec's to absorb.

   RUN CLAUDE.md §6 IN FULL, THEN ANYTHING §3 ADDS ON TOP. In particular there are
   TWO matrices and they are different:
       cd scripts     && pnpm run test:matrix:all     # root guard matrix
       cd lazytopper  && pnpm run test:matrix:all     # ops matrix  <- the one #799 missed
   Root matrix is 211 tests / 31 suites as of 2026-09-18. CLAUDE.md §6 still says
   "190 checks" and §6a says "202/30". BOTH ARE STALE. Read the count from the run.
   See [FU-SPEC-GATE-LIST-SUBSET-OF-CLAUDEMD].

★★★ IF YOUR PR CHANGES WHAT A PAGE RENDERS, `prerender-capture` WILL FAIL. THAT IS
   THE DESIGN, NOT A BREAKAGE.

   lazytopper/prerendered/ is a COMMITTED capture and it is what a crawler actually
   reads - no major AI crawler executes JavaScript. A headless browser cannot run on
   Vercel or Railway, and a GITHUB_TOKEN push triggers no workflow run (it would
   strand the PR with required checks that never ran). So the job VERIFIES AND
   SUPPLIES:

       gh run download <run-id> -n prerendered-<PR#> -D <tmp>
       # VERIFY THE CONTENT FIRST, then replace lazytopper/prerendered/ and commit

   This is NOT hand-editing - it is the supply half. #799 verified all 26 pages
   before committing rather than trusting the artifact. Append your refresh to
   [FU-PRERENDER-REFRESH-FRICTION-LOG]; the owner is measuring the ratio.

CBQ-TAB-1 IS MERGED AND OWNER LIVE-VERIFIED ON PRODUCTION.
   #799 `ce22b54a`. 191,894 bytes and 45 `mark` occurrences in the raw HTML, up
   from 186,231 and ZERO. All 26 notes pages publish 3 competency questions with
   full step-marked solutions, readable with JavaScript disabled.

IF YOU TOUCH THE NOTES SURFACE, THESE FOUR THINGS WILL BITE YOU:
   1. The Board Questions panel MUST render into the DOM and hide by CSS class.
      Do NOT convert it to `tab === "questions" && (...)`. A panel that unmounts is
      invisible to a crawler, and there is no "show solution" control by design -
      a test asserts ZERO buttons inside the panel.
   2. Content comes from a GENERATED, COMMITTED artifact
      (src/lib/boardQuestions/boardQuestions.generated.json, 73 kB). Do NOT import
      canonicalQuestionBank into the note - it drags 11 MB across 413 files into the
      notes chunk on 26 prerendered pages (PERF-1). Regenerate with:
          cd lazytopper && node --import tsx scripts/generateBoardQuestions.ts
      then run boardQuestions.guard.test.ts. The guard FAILS, it does not warn.
   3. The artifact is .json ON PURPOSE. pricing.guard.test.ts scans every .ts/.tsx
      under src/ and fails on a rupee literal; CBSE word problems legitimately carry
      them. Do NOT convert it to .ts and do NOT add a guard exemption.
      OWNER-RULED: leave it as .json where it is.
   4. Ordering is CODEPOINT, never localeCompare. 41 bank ids are lowercase and ICU
      disagrees at index 1762 - the comparator changes WHICH questions publish.

IF YOU TOUCH THE PRACTICE CTA OR PracticePage, TWO SILENT TRAPS:
   - NEVER add `source=practice` to a targeted URL. deriveArrivedTargeted checks it
     at :318 BEFORE the topic check at :319 and returns false, landing the student on
     the preset PICKER while the URL still looks correct. For the BACK link, `source`
     is consulted ONLY as the literal "trends" (practiceBackTo :663-668), so omitting
     it costs nothing; `returnTo` wins over everything. Pass `backLabel` explicitly or
     it falls through to a generic "Back".
     ⚠ `resolveBack` does NOT exist at :1063 - that line is inside a style object.
   - NoteMeta.subject is FOUR-valued (physics|chemistry|biology|maths) and
     normaliseSubject silently defaults anything not "science"/"sci" to MATHS.
     Deriving a practice subject from a note spec routes every physics, chemistry and
     biology note to maths questions WITH NO ERROR. Derive it from the BANK.

OPEN OUT OF THIS LANE (none block the next lane):
   [FU-SPEC-GATE-LIST-SUBSET-OF-CLAUDEMD]     standing instruction, above
   [FU-SRCDATA-BAN-VS-PRICING-GUARD-EXEMPTION] owner decision; CLAUDE.md §4 vs the
                                               pricing guard's src/data exemption
   [FU-PRERENDER-REFRESH-FRICTION-LOG]        running log, append your data point
   [FU-CBQ-PYQYEAR-COVERAGE-THIN]             75/78 rows carry no pyqYear.
                                               ⚠ DO NOT BACKFILL YEARS.

NOT DONE, AND DELIBERATELY SO:
   No factual-correctness review of the 78 published questions. Owner ruling (c),
   recorded as an ACCEPTED OWNER-LEVEL RISK. If that ever needs revisiting it is a
   content lane, not an SEO one.

THE OUTCOME THIS LANE EXISTS FOR CANNOT BE CHECKED FROM THE REPO:
   a week out, ask ChatGPT or Perplexity for questions on a chapter and see whether
   they cite lazytopper.com. That is the measurement that matters.
```

```
⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW ON AUTH-GATE-MOVE-1 AND ON THE #787
   TRANSFERRED CHECK. IT DOES NOT SUPERSEDE ANY BANNER ON THE EXAM TRENDS DIRECTORY.

TRUNK IS `5c5fc57b6170d6700449b4e007d5fb5781995175`, MEASURED 2026-09-16.
   5c5fc57b = #793 (AUTH-GATE-MOVE-1).

AUTH-GATE-MOVE-1 IS MERGED AND FULLY LIVE-VERIFIED.
   #793 `5c5fc57b`. Owner live-verified BOTH tiers on production 2026-09-16:
     anonymous  - paper 1 opens, paper 2 walls with the 3-a-day offer, stored
                  solutions reveal signed-out, grade control offers sign-in, no paid call
     signed-in  - papers 1-3 open, the 4th walls with
                  "Free accounts open 3 papers a day"
   The #787 transferred check 3 (signed out, reveal a stored solution) RAN AND PASSED.

   THE LOGIN WALL NOW SITS ONLY ON AI GRADING. Practice, predicted questions, the
   worksheet builder and both its PDF downloads, and 1 paper/day are reachable
   SIGNED OUT for the first time. Plan every future lane against that, not against
   the old "everything is behind login" shape.

STILL OPEN OUT OF THIS LANE - read before touching SolutionChecker:
   1. [FU-SOLUTIONCHECKER-FAILOPEN-COMMENTS-STALE] - NOT fully closed. The lane was
      required to rewrite BOTH SolutionChecker.tsx:139-152 and :420-423. It did the
      second and MISSED the first. :139-153 still says an anonymous caller is served
      (`entitled: true`) and that locking their CTA "would be a FALSE LOCK" - which now
      contradicts the server AND the shipped code in the same file. Two comment blocks
      in one file currently disagree with each other. COMMENT-ONLY FIX.
      ⚠ Do not "fix" :465-480 - that block QUOTES the old wording inside its own
      correction, so a grep for the stale phrasing hits it as a false positive.
   2. [FU-PREVIEW-AUTH-DOMAINS-BLOCK-SIGNED-IN-VERIFY] - Firebase authorized domains
      exclude hashed Vercel preview URLs, so NO lane can live-verify signed-in
      behaviour before merge. One console change (authorize the branch-alias pattern)
      raises what every future lane can prove. HIGH LEVERAGE, TINY.
   3. [FU-SPEC-AUTOTRIAL-CLAIM-FALSE] - specs and handoffs repeat "a new account gets a
      7-day trial". A fresh signup is SIGNED-IN FREE; the trial is opt-in. Never write
      copy saying a trial "starts".
   4. [FU-UID-HEADER-TRUSTED-UNVERIFIED] - unchanged, still open. A forged uid header is
      still served. Do not assume the paywall is watertight.
   5. [FU-WARMUP-UNAUTH-STEP-SOLUTION] - unchanged, still open, still its own lane.

NEXT:
   1. The SolutionChecker :139-153 comment fix - comment-only, in a file no other lane
      holds. Smallest honest unit of work on the board.
   2. Authorize the Vercel branch-alias pattern in Firebase (item 2 above). It is a
      console change, not code, and it changes the evidence ceiling for every lane.
   3. Then the next product lane, on a base re-derived from `git ls-remote` - NOT from
      this banner, which will be stale the moment anything merges.
```

```
⛔ THIS BANNER SUPERSEDES THE #787 BANNER BELOW ON THE LIVE-VERIFY AND THE COMMENT FIX.
   IT DOES NOT SUPERSEDE ANY BANNER ON THE EXAM TRENDS DIRECTORY.

TRUNK IS `b145c2e0b4f92a53692d75d97af99cdffe35355d`, MEASURED 2026-09-16.
   b145c2e0 = #790 (entitlement.cjs comment: the handler suite is 223 tests, not 64).

✅ ENTITLEMENT-NO-CREDENTIAL-1 IS CLOSED. #787 355b1ccc · docs #788 6803c8ca · #790 b145c2e0.
   Owner live-verify: PREMIUM GRADES ✅ · FREE GETS THE 402 UPGRADE PATH ✅.
   [FU-ENTITLEMENT-NO-CREDENTIAL-1-LIVE-VERIFY-OWED] and
   [FU-ENTITLEMENT-CHECKSOLUTION-COUNT-STALE] are both CLOSED.

⛔ THE THIRD §6 CHECK COULD NOT RUN AND IS TRANSFERRED, NOT SKIPPED.
   "Signed out, reveal a stored solution" has no reachable UI path: PracticeLimitGate
   redirects a visitor with no user to /login before a question renders
   (PracticeLimitGate.tsx:65-67, App.tsx:1020). The checklist assumed AUTH-GATE-MOVE-1 had
   shipped too. The SERVER half is pinned by NC5 + CONTROL 3 in entitlement.test.cjs.
   → AUTH-GATE-MOVE-1 runs it, under [FU-SOLUTIONCHECKER-FAILOPEN-COMMENTS-STALE].

NEXT:
   1. AUTH-GATE-MOVE-1 — unblocked. It MUST: rewrite SolutionChecker.tsx:139-152 and
      :420-423 (stale since 355b1ccc), run the transferred check 3, and NOT assume the
      paywall is watertight — a forged uid header is still served.
      [FU-UID-HEADER-TRUSTED-UNVERIFIED]
   2. Own lane: retire the unauthenticated warmup call — artifacts/api-server/src/index.ts:110,
      lazytopper/scripts/warmup-solution-cache.mjs:97-102, pregen-step-solutions.mjs:67.
      No allowance. [FU-WARMUP-UNAUTH-STEP-SOLUTION]
   3. Real fix for the uid header: client retries getIdToken() instead of falling back to a
      bare uid header, then delete the uid-header fail-open (entitlement.cjs:385-387) once
      entitlement.fail_open.no_uid stays near zero.
```

```
⛔ THIS BANNER SUPERSEDES THE ONES BELOW IT ON TRUNK AND ON THE EXAM TRENDS DIRECTORY.
   IT DOES NOT SUPERSEDE THE #787 BANNER ON THE PAID-ROUTE GATE — ITS NEXT LIST STILL STANDS.

TRUNK IS `60c1ed210da24f0984f62f583ddcbd40327227a9`, MEASURED 2026-09-15.
   60c1ed21 = #789 SEO-ALLCHAPTERS-RESTYLE-2.   85ecc1d1 = #786 RESTYLE-1 (handoff now written).

✅ /app/exam-trends "All chapters": muted-grey links (green on hover/focus), 11px, no visible
   title. 26 links, all visible, links+labels 5.53:1 (1440) / 5.31:1 (390).
★★ QUERY IT AS nav[aria-label="All chapters"]. nav[aria-labelledby="lt-et-all-title"] IS GONE.
★★ 11px IS A FLOOR. RECEDING IS ALLOWED; HIDING IS NOT — this block is the only cold-load path
   to any Science chapter, and a Science chapter was indexed through it.

NEXT (in addition to the #787 banner's list, whose item 5 is now DONE):
   1. Owner live-verify: directory reads as a quiet footer; hover turns a chapter green +
      underlined; all 26 legible. [FU-SEO-ALLCHAPTERS-RESTYLE-2-LIVE-VERIFY-OWED]
```

```
⛔ THIS BANNER SUPERSEDES THE ONES BELOW IT ON TRUNK AND ON THE PAID-ROUTE GATE.
   IT DOES NOT SUPERSEDE THEM ON THE SEO ARC.

TRUNK IS `355b1ccc794dffbcefb23184a2f059d94f6e41fa`, MEASURED 2026-09-15.
   355b1ccc = #787 ENTITLEMENT-NO-CREDENTIAL-1 (this handoff).
   85ecc1d1 = #786 SEO-ALLCHAPTERS-RESTYLE-1 — ITS HANDOFF IS OWED BY ITS OWN LANE AND IS NOT
              WRITTEN HERE. SEO-ALLCHAPTERS-RESTYLE-2 is in flight against the same file.

✅ #787: A REQUEST WITH NO BEARER TOKEN AND NO X-Lazytopper-Uid NOW GETS 402 (outcome
   'anonymous', counters entitlement.deny + entitlement.deny.anonymous, NEVER fail_open).
   Offered-but-invalid token, firebase-admin missing, Firestore error: still FAIL OPEN.
   Stored steps on /api/step-solution still free to anyone; only generation is denied.

★★ A UID HEADER WITHOUT A TOKEN IS SERVED (no_uid) — ON PURPOSE. paidCallHeaders.ts:81 drops
   Authorization when getIdToken() rejects but keeps the uid header: that is a signed-in
   student, not an anonymous one.

⚠⚠ SO THE PAYWALL IS CLOSED AGAINST ACCIDENTAL ANONYMITY, NOT AGAINST DELIBERATE BYPASS.
   A forged uid header (or garbage Bearer) is still served. AUTH-GATE-MOVE-1 MUST NOT ASSUME
   THE PAYWALL IS WATERTIGHT. Real fix: client retries getIdToken() instead of falling back to
   a bare uid header → then delete the uid-header fail-open. [FU-UID-HEADER-TRUSTED-UNVERIFIED]

NEXT:
   1. NOW — one-line product PR: entitlement.cjs:465 "64 tests" → 223 (checkSolution.test.cjs
      is 223). Separate PR, full CI — NOT bundled into docs (CLAUDE.md §8).
      [FU-ENTITLEMENT-CHECKSOLUTION-COUNT-STALE]
   2. Owner live-verify #787: premium grades · free sees 402 upgrade · signed-out still sees a
      stored solution. [FU-ENTITLEMENT-NO-CREDENTIAL-1-LIVE-VERIFY-OWED]
   3. AUTH-GATE-MOVE-1 is unblocked. It MUST rewrite SolutionChecker.tsx:139-152 and :420-423
      (stale from 355b1ccc) when it replaces the open button with a sign-in prompt.
      [FU-SOLUTIONCHECKER-FAILOPEN-COMMENTS-STALE]
   4. Own lane: retire the unauthenticated warmup call — artifacts/api-server/src/index.ts:110,
      lazytopper/scripts/warmup-solution-cache.mjs:97-102, pregen-step-solutions.mjs:67.
      No allowance. [FU-WARMUP-UNAUTH-STEP-SOLUTION]
   5. RESTYLE-2, on merge: correct the three handoff lines quoting
      nav[aria-labelledby="lt-et-all-title"] in a NEW dated section.
      [FU-ALLCHAPTERS-SELECTOR-QUOTE-STALE-ON-RESTYLE-2]
```

```
⛔ THIS BANNER SUPERSEDES THE ONE BELOW IT ON DISCOVERY AND ON /browse.

TRUNK IS `fe3bb61e46dc7a07ca8010d861005675edfa9404`, MEASURED 2026-09-15.

✅ [FU-CHAPTER-URLS-UNKNOWN-TO-GOOGLE] IS CLOSED (Search Console, 2026-09-14, OWNER-REPORTED).
   /app/topic-hub/life-processes: INDEXED · Referring page /app/exam-trends ·
   NO referring sitemap · Googlebot smartphone. Also indexed: trigonometry, polynomials,
   light-reflection-and-refraction. THE LINKS DID THIS, NOT THE SITEMAP.

★★★ THE "ALL CHAPTERS" LIST ON EXAM TRENDS IS PROVABLY LOAD-BEARING.
   Life Processes is SCIENCE. A cold load defaults to Maths and UNMOUNTS collapsed bands
   (ExamTrendsRanked.tsx:1279, :1246). Measured on production: the only topic-hub links
   outside the list are 5 MATHS chapters, and "life-processes" appears ONCE in the page —
   inside the list. So the list is what got a Science chapter indexed.
   Remove, hide, or lazy-mount it and all 13 SCIENCE chapters lose their crawl path.

✅ /browse STAYS OUT OF THE SITEMAP (owner ruling) — no unique content; it would compete
   with /app/ for the same canonical. No follow-up on Explore.

NEXT:
   1. Owner §6 live-verify remainder for #782 (sitemap resubmit + Request Indexing on the
      best notes URLs). [FU-SEO-NOTES-AND-LINKS-1-LIVE-VERIFY-OWED]
   2. Method fix to the premise checker — warn/fail on an anchor matching >1 line, with a
      failing fixture spec. [FU-PREMISE-ANCHOR-MULTI-MATCH-SILENT]
   3. Watch /app/notes/* in Search Console: discovered → indexed, with its referring page.
```

```
⛔ THIS BANNER SUPERSEDES THE BANNERS BELOW IT ON TRUNK, THE SITEMAP COUNT AND DISCOVERY.

TRUNK IS `8922195cdfbef4e4ad46cd121267347df08c73cd` (#782), MEASURED 2026-09-13.

✅ #782 SEO-NOTES-AND-LINKS-1 IS MERGED.
   Sitemap 33 → 59 (+26 /notes/<slug>). Google: 59 discovered, 2026-09-13 (OWNER-REPORTED).
   Crawl paths:  /app/ footer "Chapters" → /app/exam-trends
                 /app/exam-trends "All chapters" + Learn → 26 topic hubs
                 /app/topic-hub/<slug> Notes anchor → /app/notes/<slug>
   Explore → /app/browse (NOT in sitemap), which has 1 <a href> to /app/exam-trends.

★★ EXAM TRENDS IS ExamTrendsRanked.tsx. pages/app/TopicHub.tsx has NO importer.
★★ ExamTrendsRanked.tsx:1246 UNMOUNTS collapsed bands ({open && …}); a cold load shows
   5 of 26 chapters. The "All chapters" list is load-bearing — do not remove it, do not
   hide it (a hidden link list is cloaking-adjacent), and do not change band defaults.
★★★ premise_ledger_check ACCEPTS AN ANCHOR THAT MATCHES TWO LINES without warning.
   Until fixed: grep each anchor's match COUNT yourself. [FU-PREMISE-ANCHOR-MULTI-MATCH-SILENT]
⛔ SEO-ROOT-REDIRECT-1 IS CANCELLED. Do not touch RootEntry for SEO.

NEXT:
   1. Owner §6 live-verify: curl sitemap → 59; private-window /app/notes/trigonometry;
      resubmit sitemap + Request Indexing on the best 10 notes URLs.
      [FU-SEO-NOTES-AND-LINKS-1-LIVE-VERIFY-OWED]
   2. Owner ruling: is /browse deliberately unadvertised? [FU-BROWSE-SITEMAP-RULING-OWED]
   3. Method fix to the premise checker: warn on multi-match anchors.
   4. Watch Search Console: discovered → crawled → indexed for /notes and /topic-hub.
      [FU-CHAPTER-URLS-UNKNOWN-TO-GOOGLE] stays OPEN until pages are crawled.
```

```
⛔ THIS BANNER SUPERSEDES THE SEO BANNER BELOW IT ON #776 AND ON THE PRELOAD CRASH.
   Everything else in that banner (no Soft 404, the withdrawn "0 of 26" line, Live Test
   is not a crawl, DISCOVERY is the open question) STANDS.

TRUNK IS `72aef5ddfe90b9e425cc7929f7945ff65e34a203`, MEASURED 2026-09-13 with
`git ls-remote origin base/approved-thru-437`.

✅ #776 SEO-PRELOAD-CRASH-1 IS MERGED (62782e6f). The notes modal mounts only after the
   first Notes click, so katex's stylesheet is not fetched at chapter-page load.
   The "#776 is OPEN · DRAFT · HOLD" line below is OUT OF DATE.

✅ #779 SEO-PRELOAD-NET-1 IS MERGED (72aef5dd). An inline head script cancels Vite's
   vite:preloadError FOR CSS FAILURES ONLY, so a stylesheet that fails to load no longer
   sends a student to "Something went wrong — Reload App". A failed JS chunk is left to
   throw on purpose (cancelling it hands React.lazy an undefined module).

★★★ THIS WORK HAS NO SEO VALUE. DO NOT SEQUENCE SEO WORK BEHIND IT.
   None of the 33 sitemap URLs reaches a stylesheet at load; #776 closed the last
   crawlable stylesheet crash. #779 is a reliability fix for students.

★★ STYLESHEET INVENTORY (graph walk, not grep): katex + FOUR others can fail to preload
   (equation, celebrations, tutorOverlay, print). FIVE counting styles.css, which is the
   entry <link> and CANNOT throw. Not "katex + six".

★★★ A ROUTE-TABLE READ IS NOT A GATE AUDIT. RequirePremium lives INSIDE page components
   (DesktopCheckImprovePage.tsx:3291, WorksheetGenerator.tsx:1503) where App.tsx shows no
   wrapper. Before calling a surface gated or ungated: open the PAGE MODULE, and load the
   route in a fresh context and record the final path. [FU-GATE-LIVES-IN-THE-COMPONENT]

⚠ /full-mock, /chapter-test and /mock-paper are NOT ungated: MockViewGate allows ONE
   free view per week, counted in localStorage ONLY. A fresh browser context passes; a
   used browser sees the wall. No server-side counter exists.
   [FU-MOCKVIEWGATE-LOCALSTORAGE-ONLY]
   ⚠ Its getISOWeek() is not an ISO-8601 week — do not write premises from the name.
   [FU-HELPER-NAME-OVERPROMISES-ISO-WEEK]

NEXT:
   1. DISCOVERY is still the SEO question — [FU-CHAPTER-URLS-UNKNOWN-TO-GOOGLE].
   2. Owner live-verify of #779: use the app for a day; the "Reload App" screen should
      stop. A sighting with "[preload-net]" absent and "Failed to fetch dynamically
      imported module" present is a JS chunk failure, NOT a #779 regression.
      [FU-SEO-PRELOAD-NET-1-LIVE-VERIFY-OWED]
   3. #777's handoff is owed by its own lane — [FU-PR777-HANDOFF-OWED].
   4. Cheapest next closure for the net: probe /mock-paper/:slug (print.css) in a fresh
      context — no session needed. [FU-PRELOAD-NET-UNBLOCKED-STYLESHEETS]

The BANK-2027 banner below stands on its own subject and is NOT superseded by this one.
```

```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT ON THE SEO QUESTION.

TRUNK IS `7eddabee1a9273fbfdd22322d0e8ec985b22178f`, MEASURED 2026-09-11 with
`git ls-remote origin base/approved-thru-437`.

★★★ THERE IS NO SOFT 404. THE CHAPTER PAGES WERE NEVER CLASSIFIED SOFT 404 BY GOOGLE.
   OWNER-REPORTED from Search Console: Last crawl N/A · URL is unknown to Google ·
   the Pages report has NO Soft 404 bucket at all (the category is ABSENT from the
   property, not merely empty). The problem is DISCOVERY — URLs unknown to the crawler —
   NOT a quality judgement on a page Google rendered and disliked. Different problems,
   different fixes. The arc spent three PRs on the second one.

★★★ THE INHERITED "0 OF 26 · SOFT 404 · CAUSE UNKNOWN" LINE HAS NO IDENTIFIED SOURCE.
   It propagated through IMPLEMENTATION_ROADMAP.md, this file and CURRENT_STATE.md, each
   citing the one before. NO originating measurement has been found for EITHER half —
   not "0 of 26 indexed", not "Soft 404". BOTH ARE WITHDRAWN. NOTHING MAY LEAN ON THEM.
   A successor needing an index count must read Search Console and cite the reading with
   its date. DO NOT OPEN A SOFT 404 LANE.

★★ WHAT SURVIVES THE CORRECTION:
   · The render crash is REAL and reproduced — see #776 below.
   · The four dead hypotheses STAY DEAD (Firebase · the 15-second freeze · cache
     revalidation · the 6.29 MB bank chunk). Each was killed by measurement and those
     measurements are still good. DO NOT RE-CHASE ANY OF THEM.
   · #748 / #749 / #751 remain correct on their own merits.
   · Prerendering remains UNDECIDED.

⚠ A LIVE TEST IS NOT A CRAWL. URL Inspection → Live Test renders on demand and reports
   NOTHING about index status. The arc read a Live Test render failure as a crawl
   verdict. The render failure was real; the verdict was never issued.

✅ SEO-SOCIAL-HEADS-1 (#775) IS ON TRUNK AND LIVE IN PRODUCTION. A shared chapter link
   now previews as the chapter. og:title / og:description / twitter:title /
   twitter:description follow the page instead of carrying the home page's copy on all
   32 emitted pages.

⚠ THE ACCEPTANCE CONTROL FOR #775 HAS EXPIRED. Production now carries the fix, so
   re-running the recorded two-sided command returns the SAME values on both sides and
   looks vacuous. IT WAS NOT. The replacement control is the HOME PAGE, which
   writeStaticHeads.ts skips by design and which must still carry the marketing copy.
   That pair does not expire. See CURRENT_STATE.md §2.

NEXT:
   1. DISCOVERY, not page quality — [FU-CHAPTER-URLS-UNKNOWN-TO-GOOGLE]. Sitemap
      submission, internal linking, crawl budget. Scope it before building.
   2. #776 SEO-PRELOAD-CRASH-1 is OPEN · DRAFT · HOLD, held by its own author, and DOES
      NOT FIX THE CRASH. It needs a DIFFERENT MECHANISM, not a refinement of the same
      one: React.lazy imports when the lazy ELEMENT RENDERS, not when the modal opens.
      Gate on an actual open state.
   3. The owner's live-verify for #775 is still owed —
      [FU-SEO-SOCIAL-HEADS-1-LIVE-VERIFY-OWED].

The BANK-2027 banner below stands on its own subject and is NOT superseded by this one.
```

# LazyTopper — Next Action


```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. RULINGS 1–4 (#764), STEPMARK 6 (#765), SEO-CANONICAL-1
(#768), HALF-1 (#769) AND FIG-SCI-2 (#770) ARE ON TRUNK.

TRUNK IS `c355e6a3936f73afdea808959df52a5e8c4776ff` (#770 FIG-SCI-2, merged by the owner 2026-09-11T15:08:01+05:30),
HANDOFF-VERIFIED 2026-09-11 with `git log fa3662db..c355e6a3` (six commits: f0745565 = #764 rulings 1–4
14:04:31 · f260ed3c = #765 STEPMARK 6 electricity 14:11:33 · ae50e3ef = #767 docs (self-merged) 14:23:47 ·
0906777b = #768 SEO-CANONICAL-1 (cofounder) 14:32:12 · 2276686b = #769 HALF-1 14:59:53 · c355e6a3 = #770
FIG-SCI-2 15:08:01, all +05:30).
RE-DERIVE IT BEFORE ACTING:  git ls-remote origin base/approved-thru-437
OPEN PRs AT THE TIME OF WRITING: none of THIS arc's PRs — #766 STEPMARK 5 light exists as a branch but is on
   HOLD, not yet opened as a draft, pending its skeptic fold-in. Check EVERY open PR's file list before
   pushing (lane_overlap compares exact paths against ALL open PRs, bot PRs included).

WHAT #764 DID (rulings 1–4): 73 `requiresDiagram` flips (53 Z3 unbound rows + SP-M-2022-TRIG-E-001 + 9 maths
   + 10 science, their source prints no figure) + CBE-M-CG-A-001/CG-B-002 stems corrected to the printed
   figure A(−2,2) B(−1,−2) C(3,0) and BOUND (Item Bank p230 crop, maths pin 88 → 90) — owner ruling: ship
   corrected stems + bound figure. Guard 38/38. Figure cell moves for the 2 CG rows — SURFACE_TRACKER.md.

WHAT #765 DID (STEPMARK 6 electricity) — MERGED BEFORE ITS SKEPTIC: 128 rows get CBSE `[N mark]` step
   prefixes (133 annotated, 5 reverted as placeholder solutions), 44 skipped and named. The fresh skeptic
   that ran AFTER the merge returned 156/223 OK, 67 defective (8 wrong keys, 3 withholds, 27/40 chapterwise
   rows defective, 3 mis-topicked, one contestable key). Findings queued as follow-up PR ELEC-FIX-1, not yet
   built — [FU-ELEC-FIX-1-SKEPTIC-FINDINGS].

WHAT #768 DID (SEO-CANONICAL-1, cofounder session, one line): every advertised URL serves a static copy of
   the built shell naming itself canonical, fixing a crawler-dedup problem on 32 of 33 sitemap URLs. Not this
   controller's arc.

WHAT #769 DID (HALF-1): the step-mark parser now accepts the Unicode `[½ mark]` prefix — 15 rows that summed
   correctly but used the glyph instead of "0.5" stop reading unmarked-step. Publishable +15. The
   `SCQ-S-EYE-036` guard fixture is re-pointed to `SCQ-S-CTRL-042` (#770 binds EYE-036). Guard +4 blocks,
   mutation-proven. Root matrix 206/206 (30 suites).

WHAT #770 DID (FIG-SCI-2): 49 figure entries bound to 48 human Science rows (Foundation 3, chapterwise 12,
   board papers 16, sample/pre-board 13, SQP 2, APQ 2); 54 requiresDiagram flips to false. Science binder
   157 → 206, boundRows 295 → 343, figure-demanding bound 340 / unbound 99 of 439; publishable +80 on the
   lane's own base (3,212 → 3,292). Content defect found, not fixed: PYQ-S-2026-MAG-002's questionText is
   truncated mid-word — [FU-PYQ-S-2026-MAG-002-STEM-TRUNCATED]. Both matrices, build, verify-production-build
   and the asset-ships proof PASS. ⚠ LIVE-VERIFY OWED: one Foundation/Light and one board-paper Electricity
   figure renders — [FU-FIG-SCI-2-LIVE-VERIFY-OWED]. Figure cell moves for 48 science rows — SURFACE_TRACKER.md.

★ THE BANK, EVENING TOTALS (CONTROLLER-RECORDED, brief Part B + the #770 commit's own measurement):
   publishable 2,982 morning → ~3,381 evening (brief's 3,301 after #769, +80 from #770 — NOT independently
   re-measured on c355e6a3 by this lane); figure-demanding unbound 310 → 99; human rows 5,710 strict, 4,832
   excluding the 878 unverified authored rows (Batches 7–11). Full table in CURRENT_STATE.md §6.

★ OWNER RULINGS THIS AFTERNOON (CONTROLLER-RECORDED — carry every one into the next brief):
   1. Verification is a FRESH SKEPTIC re-solving EVERY row, existing rows included, not only new authored ones.
   2. The 878 July "expand" rows (28 files, Batches 7–11) are authored but never flagged `questionProvenance`
      — skeptic-verify all; survivors get `questionProvenance:"authored"` + `shapedFrom`; failures retired;
      only survivors count toward 10,000 — [FU-BATCH-7-11-AUTHORED-PACKS-UNFLAGGED].
   3. ALL QUESTIONS ON ALL FOUR SURFACES (Practice / Chapter Test / Full Mock / Worksheets) is the explicit
      target — the 146-row VSA gap is the current discrepancy — [FU-SURFACE-1-146-VSA-ROWS].
   4. The controller MAY SQUASH-MERGE PRs itself after CI green + heavy gates + skeptic fold-in — never on HOLD.
   5. The syllabus is now VERIFIED FROM OFFICIAL CBSE RESOURCES — headline gaps the live guard misses:
      Pythagoras/converse (121 rows), areas of similar triangles (51), bare "Complementary Angles" (8),
      "Completing the Square" (7), "Combinations of Plane Figures" (4); motor/EMI/generator (33) already
      correctly banned. SQP 2026-27 is not yet published — [FU-SYLLABUS-1-OFFICIAL-GAPS].

★ NEXT, IN ORDER (the controller's lane queue, brief Part D):
   1. ELEC-FIX-1 (electricity skeptic findings) and LIGHT-FIX-1 (fold into #766, still on HOLD) — both
      builders installed, no edits yet.
   2. CLEAN-1 — bank-wide non-solution-text audit (366 rows, 103 publishable) + 15 mis-keyed MCQs.
   3. SURFACE-1 — Chapter Test / Full Mock admit marks 1–2 in Section B, closing the 146-row VSA gap; a new
      surfaceReachability.guard.test.ts (installed, 7 files partially edited — read git diff first).
   4. SYLLABUS-1 — add the five official-gap strings to syllabusGuard.ts with quotes + withhold matches
      (worktree not yet created).
   5. TRI-FIX-1 (after SYLLABUS-1) — 21 defective triangles rows + the TRI-PRF-C-002 wrong-figure rebind.
   6. PROV-1 — tag skeptic survivors (PLE, triangles done; QE/AP/CHEM/ABS/MNM/CG/POLY remain).
   7. STEPMARK batches 7–13, fresh skeptic per topic BEFORE push (rank by addressable count).
   8. MS-RETRANSCRIBE — 22+ placeholder PYQ rows, official MS PDFs are on disk.
   9. Transcription wave 1 (circles+FIG, human-eye, magnetic-effects, ARC+SAV), one self-wiring PR per topic.
   10. Authoring D/E per chapter → HPQ-2027 refresh (owner allowlist needed) → guards.
   11. Docs handoff PRs after every merge batch — this one, then one after ELEC-FIX-1/LIGHT-FIX-1.

⚠ THE DAY'S COST: the 5-hour session limit at Max 20x killed every running subagent THREE TIMES today
   (≈11:00–12:20 IST 6 subagents; ≈14:30 IST STEPMARK 5/6 + the supply planner; and a third instance).
   Worktrees kept partial edits each time; lanes resumed from on-disk state without redo. The owner was given
   usage-credits / API-key options to raise the ceiling — [FU-SESSION-LIMIT-KILLS-SUBAGENTS], pending.

⚠ COORDINATION — unchanged from the previous banner: a COFOUNDER SESSION runs the SEO lanes (SEO-CANONICAL-1
   now MERGED as #768). Tell it BEFORE any push touching index.html, vercel.json, lazytopper/package.json,
   src/config/sitemapUrls.ts, src/config/canonicalUrl.ts, src/config/head.guard.test.ts, or adding / moving
   files in lazytopper/scripts/seo/.

NEW FUs (each with its own heading on the follow-ups board, 2026-09-11 rulings-1-4/STEPMARK-6/SEO/HALF-1/
   FIG-SCI-2 section): [FU-ELEC-FIX-1-SKEPTIC-FINDINGS] · [FU-LIGHT-FIX-1-SKEPTIC-FINDINGS] ·
   [FU-LGHT-FND-BEYOND-BOARD-SERVED-LIVE] · [FU-SYLLABUS-1-OFFICIAL-GAPS] · [FU-TRIANGLES-SKEPTIC-FINDINGS] ·
   [FU-TRI-PRF-C-002-WRONG-FIGURE-BOUND] · [FU-BATCH-7-11-AUTHORED-PACKS-UNFLAGGED] ·
   [FU-STEPMARK-PLACEHOLDER-SOLUTIONS-PUBLISHABLE] · [FU-SURFACE-1-146-VSA-ROWS] · [FU-15-MISKEYED-MCQS] ·
   [FU-FM-DUP-TEXT-VICTIMS] · [FU-MS-RETRANSCRIBE-PLACEHOLDER-PYQS] · [FU-AR-EL-009-KEY-CONTESTABLE] ·
   [FU-APQ-M-POLY-004-SOLUTION-CONTRADICTS-MS] · [FU-OFFICIAL-NOTE-HEREDITY-MAGNETIC-AMBIGUITY] ·
   [FU-SESSION-LIMIT-KILLS-SUBAGENTS] · [FU-FIG-SCI-2-LIVE-VERIFY-OWED] ·
   [FU-PYQ-S-2026-MAG-002-STEM-TRUNCATED].

The WS-1 + FIG-SCI-1 + PR-3 banner below is superseded ONLY in its trunk SHA, its open-PR line and its NEXT
list (all four of its steps are DONE — #764, #765, #768, #769, #770 merged; #766 carries forward as item 1
above). Its substance stands.
```


```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. WS-1 (#760), FIG-SCI-1 (#761) AND PR-3 (#763) ARE ON TRUNK.

TRUNK IS `fa3662dbf57b5d40a29b800449a545570e19a8d0` (#763 PR-3, merged by the owner 2026-09-11T13:43:16+05:30),
HANDOFF-VERIFIED 2026-09-11 with `git log e0d17da1..fa3662db` (exactly four commits, all merged by the owner:
2f623e01 = #760 WS-1 12:43:10 · 0aebd47d = #761 FIG-SCI-1 12:51:40 · 674121e7 = #762 docs 13:31:49 ·
fa3662db = #763 PR-3 13:43:16, all +05:30).
RE-DERIVE IT BEFORE ACTING:  git ls-remote origin base/approved-thru-437
OPEN PRs AT THE TIME OF WRITING: #764 DRAFT — rulings 1–4 content PR (lane/content-rulings-1-4, head d5f85b2c,
   rebased on fa3662db) — verified with `gh pr list --state open` at writing; a status claim — re-check, and
   check EVERY open PR's file list (lane_overlap compares exact paths against ALL open PRs, bot PRs included).

WHAT #760 DID (WS-1): Worksheets can offer every board-assessed Science chapter — `heredity`,
   `magnetic-effects-of-electric-current`, `human-eye-and-colourful-world` restored to worksheetModel.ts
   SCIENCE_TOPICS_RAW (13 chapters, was 10); DELETED_TOPIC_KEYS emptied; a SECOND defect fixed in the same
   file: SCIENCE_KEY_TO_TREND_KEY lacked the three keys ⇒ a restored chapter would have drawn weight 1 in
   board-weightage mode. 682 rows (243/222/217) were unreachable from Worksheets. Two existing suites now
   assert the OPPOSITE; NEW topicReachability test (14) derives the expected set from topics.ts + the bank;
   mutation-proven. Gates all PASS (worksheet vitest 98/98; both matrices; CI green). Pin file untouched.
   ⚠ LIVE-VERIFY OWED: /practice/worksheets lists 13 Science chapters — [FU-WS-1-LIVE-VERIFY-OWED].

WHAT #761 DID (FIG-SCI-1): 109 science figures bound (Item Bank 44 incl. 11 printed tables · Exemplar 34 ·
   NCERT textbook 7 · CFPQ 24), every webp sha256-matched to its manifest; SCIENCE_FIGURE_VISUALS 48 → 157;
   rows with ≥1 bound figure 186 → 295; figure-demanding bound 183 → 292 / unbound 310 → 201; publishable
   unchanged at 2,982 AT THAT POINT (pre-#763). NEW scienceFigureVisuals.reachability.test.ts pinned at 109,
   mutation-proven. NOT bound, by design: 9 draw-it rows (source prints no figure; CBE-S-MNM-B-004's image is
   missing from the PDF itself), 3 decorative photographs (CBE-S-CHEM-B-003, CFPQ-S-ABS-013, CFPQ-S-EYE-010),
   METAL-NCERT-3-VSA-006 (stem names a different table). Crops carry fragments of the SOURCE's own watermark;
   only neighbouring questions' text was whitened. Gates: both matrices PASS, build + verify-production-build
   PASS, 4 probed assets ship in artifacts/lazytopper-app/dist/public/app/figures/..., decorative control
   absent; CI green. ⚠ LIVE-VERIFY OWED: one Electricity + one Light question renders its figure on
   Practice / Chapter Test / Full Mock — [FU-FIG-SCI-1-LIVE-VERIFY-OWED]. HPQ / Mock Paper do NOT read the bank.

WHAT #763 DID (PR-3): Rule 5 of isPublishable now consults the figure binder (defaultHasBoundFigure via
   visualConceptRegistry); the guard test's 12 exact literals became floors / ceilings / partition identities
   + a negative control; discrimination proven three ways; both matrices PASS; the ONLY importer of
   publishability.ts is the guard test ⇒ nothing rendered changes, no live-verify.
   ★ LIVE, MEASURED at fa3662db (CONTROLLER-RECORDED, independent seat, relayed by the owner): publishable
   2,982 → 3,212; reasons {ai-generated-source 2952, unmarked-step 2336, requires-absent-figure 162}; rows
   with a bound figure 295 (maths 158, science 157); bogus id → 0. Partition 2952+2336+162+3212 = 8662.
   NOT the lane's 3,144: that was measured at a157c741, BEFORE #761's 109 bindings — on trunk the escape
   frees 230 (392 → 162). Both correct on their base. THE PIN-FILE SERIALISATION IS OVER: #764's guard test
   passed 38/38 after rebasing with NO pin edit. [FU-PR3-L560-GAP-HAS-NO-DIRECTION] stays OPEN (ruling on a
   literal bound for the L560 gap still pending; the identity is what is live).

★ NEXT, IN ORDER (the controller's sequence, ruling 10):
   1. OWNER MERGES #764 (draft): 73 requiresDiagram flips = 53 Z3 unbound + SP-M-2022-TRIG-E-001 + 9 maths
      + 10 science; CG pair CBE-M-CG-A-001 / CG-B-002 → stems corrected to the printed figure A(−2,2)
      B(−1,−2) C(3,0), the Item Bank p230 crop BOUND, flags stay true, maths pin 88 → 90 — per the OWNER
      RULING this afternoon (corrected stems + bound figure), which SUPERSEDES a relayed "flag off, don't
      bind" reading; 6 regex-only rows listed for review, not edited; guard test 38/38, pin file untouched.
   2. CONTROLLER PUSHES STEPMARK batches 5 and 6 (rank-1 / rank-2 topics by addressable count, scheme-based
      allocation, RECOVER-1 skip honoured) — no longer gated on the pin file.
   3. FIG-SCI-2 — 108 rows: worksheets / Foundation / chapterwise / PYQ / SQP science (CONTROLLER-RECORDED
      split gdr 35 · fnd 17 · chapterwise 15 · pyq 19 · preboard 18 · sqp 2 · other 2). Same method as
      FIG-SCI-1; post-#763 each binding of a step-marked row MOVES the publishable floor — state the
      measured delta in the lane's §0, derived through rule order on the base you land on.
   4. WAVE 4 transcription per the SUPPLY PLAN (per-chapter gap table + on-disk source plan, in build):
      STEPMARK per chapter (1,890 annotatable) · transcription per chapter from the PDFs · AI-pack
      retirement per topic once its human supply lands · fresh skeptic per PR.
   THEN wave 5 authoring → HPQ-2027 refresh → guards (unchanged from the TIERMAP-1 banner).

⚠ COORDINATION — a COFOUNDER SESSION runs the SEO lanes (SEO-CANONICAL-1 dispatched: a post-build script
   under lazytopper/scripts/seo/, package.json, possibly vercel.json and src/config/sitemapUrls.ts). Tell it
   BEFORE any push touching index.html, vercel.json, lazytopper/package.json, src/config/sitemapUrls.ts,
   src/config/canonicalUrl.ts, src/config/head.guard.test.ts, or adding / moving files in
   lazytopper/scripts/seo/. Stale remote branch lane/engine-1-ten-pages (retired /questions arc) is flagged
   for closure — branch deletion is an OWNER action, never an agent's. Full note: OPEN_QUESTIONS, 2026-09-11
   WS-1 + FIG-SCI-1 + PR-3 section, `### COORDINATION`.

★ LESSONS OF WAVE 1 (CONTROLLER-RECORDED — carry them into every brief):
   · a predicted delta must be re-derived THROUGH rule order (+162 not +183) — run the predicate, never
     subtract — and ON THE BASE YOU LAND ON (+230 at fa3662db, not +162 at a157c741);
   · `scope:guard --mode product` fails-by-classification on lazytopper/scripts diffs → `--mode mixed`;
   · the main checkout's node_modules is dangling → each lane installs its own;
   · a 429 session limit kills every subagent at once; worktrees keep partial edits; a RESUME brief that
     reconciles `git diff` against the spec recovers without redo — commit locally as soon as verified;
   · deterministic topic ranking (count DESC, key ASC) prevents sibling builders colliding.

NEW FUs (each with its own heading on the follow-ups board, 2026-09-11 WS-1 + FIG-SCI-1 + PR-3 section):
   [FU-WS-1-LIVE-VERIFY-OWED] · [FU-FIG-SCI-1-LIVE-VERIFY-OWED] · [FU-PR3-L560-GAP-HAS-NO-DIRECTION] ·
   [FU-21-BOUND-ROWS-STILL-UNMARKED]. UPDATED IN PLACE: [FU-WORKSHEETS-RETIRED-TWINS-OLD-KEYS] (WS-1 merged;
   the twins' dead keys remain), [FU-METAL-NCERT-3-VSA-006-STEM-NAMES-WRONG-TABLE] and
   [FU-CFPQ-S-ENV-005-DIAGRAMDESCRIPTION-MISMATCH] (FIG-SCI-1 merged; both still open).

The TIERMAP-1 banner below is superseded ONLY in its trunk SHA, its open-PR line and its NEXT list
(steps 1, 2 and 4 of that list are DONE — #760, #763, #761; step 3 is draft #764). Its substance stands.
```


```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. TIERMAP-1 (#759) IS ON TRUNK.

TRUNK IS `e0d17da19d6624dfd2ec014e9909f512e0573e2b` (#759, merged by the owner 2026-09-11T12:23:45+05:30),
HANDOFF-VERIFIED 2026-09-11 with `git log ee610799..e0d17da1` (exactly one commit; before it ee610799 = #758 docs).
RE-DERIVE IT BEFORE ACTING:  git ls-remote origin base/approved-thru-437
OPEN PRs AT THE TIME OF WRITING: WS-1 DRAFT (lane/ws-1-worksheet-topic-reachability, head d131b4b9)
   — a status claim, re-check with `gh pr list --state open` and check EVERY open PR's file list
   (lane_overlap compares exact paths against ALL open PRs, bot PRs included).

WHAT #759 DID: `CanonicalQuestion` gained `questionProvenance?: "transcribed" | "authored"` and
   `shapedFrom?: string` (predictionTypes.ts, +18 lines, NOTHING else — ruling 7 honoured exactly).
   ABSENCE = legacy, NEVER authored. NEW questionProvenance.guard.test.ts: an authored row must name
   shapedFrom (bank id or ≥12-char citation), carry a LEADING `[N mark]` on EVERY step summing to marks
   (parser = stepMarks imported from scripts/seo/publishability, the pin file's own), have ≥1 step, and
   not be an AI-pack id. 0 authored rows today, pinned ≥ 0; 8 positive controls; mutation-proven.
   Gates: tsc · typecheck:test · mojibake · scope:guard inspected=2 · vitest 13/13 · lazytopper matrix
   527/527 · root matrix 206/206 (30 suites) · CI green. Pin file NOT in the diff. It UNBLOCKS authoring.

★ NEXT, IN ORDER (the controller's sequence, ruling 10 — NO cofounder session in this arc):
   1. MERGE WS-1 when green (owner merges; live-verify /practice/worksheets — heredity,
      magnetic-effects-of-electric-current, human-eye-and-colourful-world must be offered; 682 rows).
   2. PR-3 — publishability figure escape + the pin file's 12 exact literals → monotone bounds
      (in build). Until it lands every content PR re-pins the file ⇒ ONE content PR at a time.
   3. Rulings 1–4 content PR — 53 Z3 flag flips (2 diagramDescription rows checked individually) +
      CG-A-001/CG-B-002 stems to the printed figure with the two crops bound + TRIG-E-001 + 9 maths +
      12 science requiresDiagram→false (in build; AFTER PR-3 — shares the pin file).
   4. FIG-SCI-1 PR — 109 science figures (itembank 44 · exemplar 34 · ncert 7 · cfpq 24), every crop
      eye-confirmed, scienceFigureVisuals.ts + reachability test (in build).
   5. WAVE 4 — parallel by chapter, file-disjoint: STEPMARK (1,890 annotatable of 2,336 addressable;
      the 446 that cannot distribute at 0.5-mark granularity → re-extract marks or retire) ·
      TRANSCRIPTION per chapter from the PDFs (Item Bank, CFPQ, PYQ 2026, Exemplar, NCERT, Foundation;
      the July corpus is a TARGET LIST, not rows — [FU-JULY-CORPUS-IS-AN-INDEX-NOT-ROWS]) ·
      AI-PACK RETIREMENT per topic once its human supply lands · fresh skeptic per PR.
   THEN wave 5 authoring (per chapter, D/E first, questionProvenance:"authored" + shapedFrom, floor ~350,
   total ~10,000) → HPQ-2027 refresh ([FU-HPQ-2027-REFRESH]; needs an owner src/data allowlist first;
   two HPQ ops gates are ALREADY RED on trunk — [FU-HPQ-OPS-GATES-ALREADY-RED]) → guards.

MEASURED, NOT ASSUMED (controller's scouts at a157c741; #759 changed no row): human rows 5,710
   (min surface-areas-and-volumes 106, max light 660; 19/26 topics < 250); 4-mark cell < 75 in 26/26
   topics, 5-mark < 75 in 25/26; format-vs-marks 439 (wide rule; the ≈843 NOT reproduced); all 413
   pack files wired. Surfaces: Practice = universal door, no structural filter; ChapterTest / Full Mock
   exclude non-MCQ 1-markers (Full Mock also MCQ-shaped rows with marks 2–5 and unkeyed MCQs); NO surface
   filters AI or requiresDiagram; HPQ / MockPaper / WeakArea / Check&Improve do NOT read the bank.

⚠ ENVIRONMENT: the main checkout's node_modules/.pnpm links into a DELETED worktree — every lane
   removes its two junction LINKS and runs `corepack pnpm install --frozen-lockfile` in its OWN
   worktree ([FU-MAIN-CHECKOUT-NODE-MODULES-DANGLING]). Never touch the main checkout.

NEW FUs (each with its own heading on the follow-ups board, 2026-09-11 TIERMAP-1 section):
   [FU-HPQ-2027-REFRESH] · [FU-HPQ-OPS-GATES-ALREADY-RED] · [FU-JULY-CORPUS-IS-AN-INDEX-NOT-ROWS] ·
   [FU-METAL-NCERT-3-VSA-006-STEM-NAMES-WRONG-TABLE] · [FU-CFPQ-S-ENV-005-DIAGRAMDESCRIPTION-MISMATCH] ·
   [FU-Z3-DANGLING-VISUALEXPLAINERID] · [FU-MAIN-CHECKOUT-NODE-MODULES-DANGLING] ·
   [FU-WORKSHEETS-RETIRED-TWINS-OLD-KEYS].

The FIG-MATHS-1 banner below is superseded ONLY in its trunk SHA, its open-PR line and its NEXT line
(FIG-SCI-1 is now step 4, behind WS-1 / PR-3 / the rulings 1–4 content PR). Its substance stands.
```


```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. FIG-MATHS-1 (#757) IS ON TRUNK.

TRUNK IS `a157c741a494b97bdf760db95888fa7ccbea8aad` (#757, merged 2026-09-11T02:06Z),
HANDOFF-VERIFIED 2026-09-11 with `git log 00153896..a157c741` (two commits: #754 docs, #757).
RE-DERIVE IT BEFORE ACTING:  git ls-remote origin base/approved-thru-437
OPEN PRs AT THE TIME OF WRITING: NONE — a status claim, re-check with `gh pr list --state open`.

WHAT #757 DID: 88 maths questions render the figure their source printed, cropped from the
   authentic PDF (Item Bank 49 · APQ 13 · PYQ 11 · SQP 7 · preboard 4 · NCERT 3 · Exemplar 1).
   mathsFigureVisuals.ts 70 → 158 entries; figure-demanding rows BOUND 95 → 183, UNBOUND 310;
   publishable UNCHANGED at 2,982 (Rule 5 cannot see the binder — that is PR-3, now the controller's lane per ruling 10,
   which MAY PUSH NOW). Pin file untouched, as expected pre-PR-3.

★ NEXT ACTION IS **FIG-SCI-1** — Item Bank Science + NCERT Exemplar/textbook science (~140 rows).
   Spec: BANK-2027 brief §D1 (Desktop/diff/content session/Report/
   BANK-2027_STATE_AND_NEXT-WINDOW_BRIEF_2026-09-11.md). Branch `lane/fig-sci-authentic-1`, fresh
   worktree. ALLOWED: `lazytopper/src/data/figures/scienceFigureVisuals.ts` (free — #752 is on
   trunk as 7eea064c) · NEW assets under `lazytopper/public/figures/{itembank,exemplar,ncert}-science/`
   · NEW `scienceFigureVisuals.reachability.test.ts` · the pin file ONLY if post-PR-3 and a pin
   moves by the stated amount. FORBIDDEN: any question row, predictionTypes.ts,
   canonicalQuestionBank.ts, mathsFigureVisuals.ts, publishability.ts, components, handoff/.
   Same method as FIG-MATHS-1: scout targets → crop per family → EYE-CONFIRM EVERY CROP against
   its stem → bind in the one-line shape → mutation-prove the reachability test → counts
   before/after by runtime import (brief §D2). Rows whose source prints no figure are LISTED,
   never guessed. The 26 still-unbound CFPQ science rows are the controller's too (ruling 10) and follow in their own batch.
   ⚠ State in its §0 which side of PR-3 it sits on. ⚠ NEVER open it beside a STEPMARK batch.

THEN — THE SEQUENCE IS THE CONTROLLER'S (ruling 10, later the same day: NO cofounder session in this
   arc; the Fable controller owns PR-3, STEPMARK batches, the pin file, canonicalQuestionBank.ts,
   QuestionVisualAid.tsx; the COORD_BANK-2027_* signals and "announce before touching X" are moot),
   DRIVEN BY THE ~10,000-QUESTION TARGET (ruling 8: all correct, all [N mark] step-marked to CBSE 2026-27,
   roughly equal per topic FLOOR-ONLY, all reachable from PracticeHub / ChapterTest / Full-length /
   Worksheets, fast). AI rows (2,952) are EXCLUDED and RETIRED per topic as verified supply lands;
   verification is SKEPTIC-ONLY (ruling 9). WAVES:
   1. FIG-SCI-1 + enabling PRs (PR-3 figure escape · content PR for rulings 1–4 · TIERMAP-1, ruling 7 ·
      the ruling-5 UI lane on QuestionVisualAid.tsx)
   2. bulk step-mark / transcription per chapter, retiring that topic's AI rows as its supply lands
   3. authoring (named authentic template, skeptic re-solve, owner merges)
   4. HPQ-2027 refresh (ruling 11: predicted set re-derived for 2027, every prediction step-marked)
   5. surface reachability / guards.

ALL ELEVEN OWNER RULINGS (brief Part E + four later the same day) ARE RECORDED VERBATIM in
   OPEN_QUESTIONS_AND_FOLLOWUPS.md, 2026-09-11 section. New FUs: [FU-Z3-REQUIRESDIAGRAM-FLAG] ·
   [FU-CBE-CG-COORDINATES] · [FU-SP-TRIG-E-001-DECORATIVE] · [FU-18-NO-FIGURE-ROWS-HELD-BY-RULE5] ·
   [FU-QUESTIONVISUALAID-NOT-ON-SOLUTIONCHECKER-WEAKAREA]. CLOSED: [FU-Z3-DIAGRAM-EXISTENCE-UNKNOWN]
   — the 53 Z3 rows have NO source diagram (51 carry only the photograph #750 removed, PLE-008 two
   photographs, ST-001 none).

The SEO / PERF banner below is superseded ONLY in its trunk SHA and its NEXT line. Its substance
stands: the Soft 404 cause is UNKNOWN, the four dead hypotheses stay dead, the topic-hub
module-graph lane remains unspecced product work, prerendering remains undecided.
```


```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. THE SEO / PERF ARC IS CLOSED.

TRUNK IS `001538964ffd7422a0221116abdb089a07c97e98` (#753), MEASURED 2026-09-10
with `git ls-remote origin base/approved-thru-437`.

★★ THE SOFT 404 CAUSE IS **UNKNOWN**. FOUR HYPOTHESES ARE DEAD, EACH BY MEASUREMENT:
   Firebase · the 15-second freeze · cache revalidation · the 6.29 MB question-bank chunk.
   DO NOT RE-CHASE ANY OF THEM. An honest unknown beats a fifth theory to disprove.

⚠ #748 (PERF-1) AND #749 (SEO-CACHE-1) ARE BOTH CORRECT AND NEITHER FIXED THE SOFT 404.
   Do not read the live bug as a regression. Both stand on their own merits.

NEXT LANE, UNSPECCED — SCOPE FIRST, NO PRODUCTION CODE:
   get canonicalQuestionBank out of the topic hub's module graph.
   ⚠ A PRODUCT LANE, NOT AN SEO ONE. 10.64 MiB of JS to read a notes page is
   indefensible on Indian mobile data. IT MAY NOT TOUCH THE SOFT 404 AT ALL.

THEN: SEO-LINKS-1 · the six remaining stem surfaces · the unwired entry scripts
      · [FU-TSCONFIG-HOLES] · [FU-PREDICTIONCORE-BUILD-COST].

PRERENDERING REMAINS UNDECIDED. It must not be the first move even if chosen —
it would MASK a chunk-loading failure a student would still hit in-app.
```

```
⛔⛔ THIS BANNER SUPERSEDES EVERY BANNER BELOW IT. Wave MI-INTEGRITY-10 IS CLOSED.

TRUNK IS `f07f33ceed9fc8ad10bd7a7c43e7d385470cb289` (#708), MEASURED 2026-08-27.
RE-DERIVE IT BEFORE ACTING -- THIS LINE IS A STATUS CLAIM AND IT IS STAMPED FOR A REASON:
  git ls-remote origin base/approved-thru-437

⚠ OPEN PRs: ZERO, measured 2026-08-27, AFTER #708 merged (f07f33ce, cofounder-skill/ only).
  ⚠⚠ DO NOT READ THAT AS A STANDING PROPERTY. During this one lane, SKILL-SINGLE-SOURCE was
  reported UNPUSHED, then found OPEN as #708, then found MERGED -- and ALL THREE REPORTS WERE
  TRUE WHEN MADE. A STATUS FACT IS A PROPERTY OF AN INSTANT.
  ⇒ AND THE RULE HAD ALREADY BEEN WRITTEN DOWN BY THE PARTY THAT THEN DID NOT APPLY IT.
    A RULE THE AUTHOR HAS WRITTEN DOWN IS NOT A RULE THE AUTHOR IS APPLYING.
  `lane-overlap` COUNTS DRAFTS and compares EXACT paths: no lane may list `cofounder-skill/SKILL.md`.

★ NEXT ACTION IS **LANE B** — the `resolved` flag and the false ungraded sentence, all six surfaces.
  ITS ALLOWLIST MUST REACH FOUR SITES, NOT TWO:
     `checkSolution.cjs:1613` and `:2078`        -- where `resolved` is DISCARDED
     `PracticePage.tsx:2702` and
     `gradedAnswerAssembly.ts:237-238`           -- where the false sentence renders, DUPLICATED
  RENDERER-ONLY = correct words over destroyed data. CALL-SITES-ONLY = fixed data under false words.
  ⚠ LOCATE THOSE FOUR BY TEXT, NOT BY THE NUMBER. #706 changed `checkSolution.cjs` by +38 lines,
  so anchors written at `3d16a643` are stale. THE TEXT WINS, AND SAY WHICH METHOD YOU USED.

⛔ THE ORDER IS SEQUENTIAL AND THE FIRST THREE SHARE ONE FILE:
     Lane B  ->  taxonomy re-scope  ->  departure/unattempted  ->  splitpaper scout
             ->  TAXONOMY-3BUCKET   ->  Me/Progress
  Lane B, the taxonomy re-scope and departure/unattempted ALL EDIT `checkSolution.cjs`.
  NEVER RUN TWO OF THEM AT ONCE. No allowlist can separate two lanes on one file.

⛔⛔ THREE DEBTS THAT ARE NOT LANE B's, AND WILL BE LOST IF NOBODY CLAIMS THEM:
  1. `ops/AGENT_STANDING_RULES.md` OWES SEVEN SPECIMENS/RULES from this wave and ONE CORRECTION.
     An `ops/`-ONLY LANE IN ANOTHER WINDOW OWNS IT. ✅ #708 HAS LANDED, so it can be anchored now.
     ★ HANDED OVER SOLVED: the sentence to correct at `:106-107` WRAPS ACROSS TWO LINES, so a
     line-based `grep -F` for the whole sentence returns ZERO — which the standing rules define as
     "guarding text that does not exist." USE THE SINGLE-LINE FRAGMENT ON LINE 107.
     ⇒ AN ANCHOR MUST NOT SPAN A LINE WRAP.
     ⛔ DO NOT ASSIGN THE NEW SPECIMEN A NUMBER. The ledger tips at #17 and the #11-vs-#12
     ambiguity is unresolved — guessing would be specimen #11 committed ON the specimens.
  2. `CLAUDE.md` §4a's APPLICABILITY CARVE-OUT WAS RULED AND NEVER LANDED.
     `[FU-CLAUDEMD-S4A-APPLICABILITY-CARVEOUT-NOT-LANDED]`. §4a on trunk is ABSOLUTE: it has no
     provision for a surface where the behaviour cannot apply, so as written it commissions an
     impossible fix on Worksheet and C&I multi. RE-VERIFIED at `f07f33ce` with a positive control.
     ⇒ OWNER'S RULING: "MY RULING DIED IN A BRIEF AND NEVER REACHED THE FILE LANES READ. THAT IS
       FAILURE CLASS 4 — A RULING WITH NO ARTEFACT — FIRING ON THE VERY AMENDMENT MADE TO
       PREVENT THAT CLASS."
     A DOCS LANE MAY NOT EDIT `CLAUDE.md`. THE OWNER RULES WHO DOES.
  3. `cofounder-skill/SKILL.md`'s "THE FIVE LAWS" HEADING CARRIES SIX ENTRIES (#707 added the
     sixth and left the heading standing). ⛔ OWNER'S RULING: LEAVE IT.
     "VISIBLE DRIFT BEATS A SILENT RENUMBER." Recorded as owed, deliberately NOT fixed —
     a quietly corrected heading is indistinguishable from one that was always right.

★ AND THE RULE THAT PRODUCED ALL THREE OF THOSE ENTRIES:
     A RULING THAT LIVES ONLY IN A BRIEF IS A RULING THAT DIES WITH THE BRIEF.
     A finding in a report is a finding that dies with the report.
```

```
⛔⛔ THIS BANNER SUPERSEDES THE `SUBJECT-RULES-PORT` / `STUB-503` BANNER BELOW. BOTH ARE DONE.

The block below says "STUB-503 IS BLOCKED, NOT READY" and points at #690 as a draft.
BOTH STATEMENTS WERE TRUE ON 2026-08-20 AND ARE FALSE NOW. They are left unedited because a
dated instruction is evidence of what was known when. VERIFIED BY COMMAND at trunk deddf595:

  #690 merged as 40e7f505 (SUBJECT-RULES-PORT)   -- git log --oneline -- .../checkSolution.cjs
  #695 merged as 6260db7c (STUB-503)             -- gh pr view 695 --json mergeCommit

WHAT IS STILL LIVE IN THAT BLOCK: the warning about `premise_ledger_check.mjs --worktree=.`
resolving anchors against WHATEVER TREE YOU STAND IN, never against the ledger's declared Base
SHA. [FU-PREMISE-GATE-IGNORES-DECLARED-BASE-SHA] IS STILL OPEN. Cut your worktree at the spec's
Base SHA and gate it from INSIDE that worktree.

AND ONE THE GATE STILL CANNOT SEE AT ALL: [FU-PREMISE-GATE-BLIND-TO-PROSE-ANCHORS] -- a spec can
pass --strict-anchor 5/5 and STILL carry a rotted line reference in its RULING PROSE, because no
gate reads prose. That is exactly where TAXONOMY-3BUCKET's rotted carve-out survived. LOCATE
CARVE-OUTS BY TEXT.
```


```
⛔⛔ READ THIS BEFORE DISPATCHING `SUBJECT-RULES-PORT` OR `STUB-503`.

`83BC0AEE0189` IS A DEAD SPEC HASH. THE LIVE SUBJECT-RULES-PORT SPEC IS `41C887056BB8`
(15,587 bytes). The dead hash still appears at FOUR sites in THREE files under handoff/ --
NEXT_ACTION.md (twice), CURRENT_STATE.md and OPEN_QUESTIONS_AND_FOLLOWUPS.md -- all of them
inside DATED entries that are deliberately NOT edited, because a dated entry is evidence of
what was known when. THIS BANNER SUPERSEDES ALL FOUR.
An agent that COMPLIES with those lines dispatches a spec the owner REPLACED because his own
live-verify disproved it, and no gate in this repository would stop it.
=> That work is DONE and is PR #690 (draft as of 2026-08-20 -- re-derive with `gh pr view 690`).

STUB-503 IS BLOCKED, NOT READY. Its declared Base SHA `3d22ff88` is DEAD -- three merges
behind trunk -- and all four of its anchors fail the premise gate. RE-ANCHORING IS THE
OWNER'S JOB; a controller may not author it.

WARNING ABOUT THE GATE ITSELF: `premise_ledger_check.mjs --worktree=.` resolves anchors
against WHATEVER TREE YOU ARE STANDING IN and NEVER compares it to the ledger's declared
Base SHA. Cut your worktree at the spec's Base SHA and gate it from INSIDE that worktree.
A red means "check the tree" BEFORE it means "the citation is wrong".
[FU-PREMISE-GATE-IGNORES-DECLARED-BASE-SHA]
```

```
⚠⚠ READ THIS BEFORE PROVISIONING ANY DATABASE TABLE.

PROVISIONING `tutor_cache` OR `step_solutions` MAKES #671's CRASH PATH REACHABLE.
The hit-count UPDATE in lazytopper/server/services/tutorCache.cjs sits behind
`bestScore >= SIMILARITY_THRESHOLD && bestRow`; `bestRow` requires the SELECT to succeed,
which it cannot while the table is absent. The crash is latent ONLY because the cache never
hits. #671 is on trunk — CONFIRM IT IS DEPLOYED, NOT MERELY MERGED, before creating either
table. Merged is not deployed.
```

# Updated: 2026-08-25 (post-**WAVE MI-INTEGRITY-3**, docs-only lane `HANDOFF-MI9`. Trunk `65b6c0e2b1973d4042a383931a25d66c9330b95c` — **re-derived with `git ls-remote`, and re-derived a SECOND time after a mid-lane spec reissue; it did NOT move during this wave.** **FOUR PRs ON TRUNK — `#699` `f34c395b` · `#700` `ec97f743` · `#701` `c587a4ae` · `#702` `29220c44`.** ★★★ **THE HEADLINE: THE GRADER ARC'S FOUR FIXES WERE ON TRUNK WITH NO HANDOFF ENTRY, AND THE RECORD ACTIVELY SAID THEY HAD NOT SHIPPED** — their lane names appeared only as *"awaiting owner commit + push"*, *"HOLD"* and *"blocked on 3 owner rulings"*, which is worse than absence. ⚠ **The dispatch's own phrasing "their changes appear in NO handoff" was itself literally FALSE and the lane corrected it.** **WHAT A STUDENT GOT: a chapter is a weakness only on EVIDENCE (`#699`) — every chapter had qualified for every student permanently, a new student scored 45 and A PERFECT-RECORD STUDENT STILL SCORED 30 against a threshold of 5, because a retired page's silence was scored as ignorance, AND PARENTS SAW IT; a right answer reached by broken reasoning is now visible to MI and the tutor (`#700`), where `stepDetails` had been ALWAYS EMPTY for objective questions, right and wrong alike; a student who loses marks is told WHY and one who catches their own slip KEEPS THE MARKS (`#701`) — THE PRODUCT HAD BEEN PUNISHING SELF-CORRECTION; and the grader can finally be measured (`#702`), 8 rules to 16 with TEN ARRIVING BY IMPORT, NOT COPY, so the harness cannot drift from the grader by transcription.** ★★★ **THE MOST VALUABLE OUTPUT OF THIS WAVE WAS A LANE THAT REFUSED TO START: `HANDOFF-MI9` v1 was BLOCKED at its own §0c.0 premise gate — its ledger carried THREE columns where `premise_ledger_check.mjs` requires SIX, so THE CHECKER RETURNED EARLY AND NO PREMISE ROW WAS EVER ANCHOR-CHECKED.** ⇒ ★★ **The four column errors were ALL TRUE and still UNDER-DESCRIBED what the run established, which was nothing whatever about the premises — SPECIMEN 11 FIRED ON THE GATE'S OWN OUTPUT.** **CONTROL: `ops/AGENT_SPEC_TEMPLATE.md` fails at ROW level having PASSED the column stage, proving the stage is passable and that v1 specifically failed it.** ⇒ **RULE, NOW STANDING: AUTHORS ARE NOT EXEMPT FROM THE GATE THEY COMMISSIONED — and a gate the author ran is not a gate you ran; the lane re-ran v2's gate independently (`10 premises · 7/7 anchors RESOLVED · 0 UNCHECKED · 3 UNVERIFIED · exit 0`).** ★★★ **FOUR CONTROLLER PREMISES WERE OVERTURNED FROM BELOW: the ledger shape; `CLAUDE.md` §10 (v1 said "expect NO hit in §10" — FALSE, `CLAUDE.md:241` INSIDE §10 says *"log it in `DECISION_LOG`"* ⇒ **§10 IS INTERNALLY INCONSISTENT: IT DIRECTS YOU TO LOG TO THE VERY FILE IT OMITS FROM ITS OWN UPDATE LIST**, a sharper indictment than "it omits it"); the mojibake blindness; and an INVENTED WIRE-2 contradiction (the record is UNANIMOUS ACROSS NINE RESTATEMENTS — B2 STRUCK).** ⇒ **The instruction that produced all four is "RE-DERIVE IT, DON'T INHERIT IT — IF YOUR FINDING DIFFERS FROM THE CONTROLLER'S, YOURS WINS."** ★★★ **B1 SETTLED BY TWO-SIDED CONTROL: `check:mojibake` DOES REACH `handoff/`. `repoRoot` is `git rev-parse --show-toplevel`, NOT `lazytopper/`, and `handoff/` sits in `REPORT_ONLY_PREFIXES` — SCANNED, COUNTED AND PRINTED ON EVERY RUN, MERELY NOT ENFORCED.** Injection into `handoff/CURRENT_STATE.md` moved report-only hits `17 -> 18` at exit 0; injection into the enforced `ops/AGENT_STANDING_RULES.md` moved enforced hits `0 -> 1` at **exit 1**; both reverted, removal proven, baseline re-measured identical. ⇒ ⛔ **`ops/CONTROLLER_SUBAGENT_MODEL.md:373` IS FALSE ON TRUNK — "STRUCTURALLY BLIND" IS NOT "REPORT-ONLY", the claim was true of an older revision, was fixed under `[GUARD-3]`, and SURVIVED AS A RESTATED FACT IN THREE DISPATCHES AFTER IT STOPPED BEING TRUE.** ★★ **SPECIMENS 9-15 ARE NOW IN `ops/AGENT_STANDING_RULES.md`, WHICH CONTAINED ZERO SPECIMENS BEFORE THIS LANE** — sourced from the CANONICAL table, the same close-out's EARLIER table being SUPERSEDED with **11 and 12 TRANSPOSED**, which is itself specimen 11: two true lists presented as one. ⚠ **THREE GOVERNING-DOC CORRECTIONS ARE FOLLOW-UPS, NOT EDITS — `ops/CONTROLLER_SUBAGENT_MODEL.md:373` and `:181`, and `CLAUDE.md` §10 — all FORBIDDEN to a docs lane; THE OWNER RULES ON WHO CORRECTS A GOVERNING DOC.** ⚠ **`[FU-CLAUDEMD-S10-OMITS-DECISION-LOG]` now raised by FIVE lanes.** ⚠ **NEW: `[FU-MOJIBAKE-HANDOFF-DRIFT-UNGATED]` — the scanner's comment says "the residual 8" and the gate reports 17 across 6 files; `handoff/` is REPORT-ONLY so NOTHING EVER GOES RED on that drift.** ⚠⚠ **THE OWNER'S ERRATUM SLOT IS RESERVED AND EMPTY — six GRADER-LIVE-DEFECTS-SCOUT premises were disproved, four of them wrong statements about the repo, and THE OWNER WRITES THAT TEXT HIMSELF; a controller never authors an erratum and neither does a lane.** **`[FU-DPDP-GUARDIAN-CONSENT]` is STILL UNRULED and LAUNCH-BLOCKING.** **`[FU-SHEET-DORMANT-NO-CONSUMER]` STAYS OPEN — `#682` is on trunk but BEING ON TRUNK IS NOT BEING TRIGGERED.**)
# Previously: 2026-08-24 (post-**WAVE MI-INTEGRITY-7 + WAVE MI-INTEGRITY-8**, docs-only lane `HANDOFF-MI8`. Trunk `deddf595` — ⚠ **trunk MOVED FOUR TIMES across the two waves: `fd85835e` → `6260db7c` → `f75e8356` → `deddf595`.** **THREE CONTROLLERS, NINE UNITS, FOUR PRs ON TRUNK — `#694` · `#695` · `#696` · `#697`, ALL MERGED AND ALL VERIFIED BY `gh pr view --json mergeCommit` + `git log -- <path>`.** ⚠⚠ **ONE ENTRY COVERS TWO WAVES BECAUSE WAVE MI-INTEGRITY-7 CLOSED WITHOUT A HANDOFF PR**, and ⚠⚠ **CONTROLLER A's CLOSE-OUT IS STALE ON ITS OWN CENTRAL FACT — it says *"NOTHING OF MINE IS ON TRUNK"* and lists A3 as NOT PUSHED, and BOTH ITS PRs MERGED. Derive lane tables from `gh`/`git`, never from a close-out.** ⛔ **NO CONTROLLER C CLOSE-OUT EXISTED ON DISK — nothing in this handoff is C's content and none was invented on C's behalf.** ★★★ **THE HEADLINE: THE GRADER ARC'S LAST WAVE SHIPPED FOUR PRs AND STOPPED A FIFTH, AND THE MOST VALUABLE THING IT PRODUCED WAS THE LANE THAT REFUSED TO BUILD** — **FIVE units returned HOLD with ZERO files and every refusal was correct.** ⚠⚠⚠ **THE FINDING THAT OUTWEIGHS THE FIXES: losing `AI_PROVIDER` ALONE, with a valid API key present, flipped production into fabricating grades — HTTP 200, a fabricated 70%, an invented sentence about a student's own working, all flowing into Mistake Intelligence, the store the tutor reads. ONE ENVIRONMENT VARIABLE WAS THE WHOLE DISTANCE BETWEEN THIS PRODUCT AND INVENTING MARKS FOR CHILDREN. `#695` closes it** — ⚠ **and the live-verify must UNSET THE VARIABLE AND RESTART; `resolveConfig` runs ONCE AT BOOT, so revoking a key at runtime tests the wrong thing and comes back falsely clean.** ★★★ **AND TWICE A SCREENSHOT FOUND A DEFECT AFTER EVERY GATE WAS GREEN — once with 199 green assertions behind it, and once where ALL FOUR `PracticePage` SUITES WERE 35/35 GREEN BEFORE AND AFTER THE FIX.** ⇒ **A FIX REMOVES A DEFECT; CLOSING THE HOLE REMOVES THE REASON IT SURVIVED.** ⚠⚠ **THE COST, OWNER-RULED NOT TO BE SMOOTHED: `#696` KNOWINGLY SHIPS A THIRD COMPONENT OVER ONE SHAPE, so `[FU-READ-SHEET-TWO-PATTERNS]` is LARGER after this lane than before it — CHOSEN, NOT OVERLOOKED.** ⚠⚠ **U3 `TAXONOMY-3BUCKET` IS SPECIFIED (`15547 / 5D4DC3B95304`; `168944EC3C03` and `70CD15ED1062` ARE DEAD), REPAIRED ON FOUR DEFECTS, AND NOT BUILT — stopped by a HARD COLLISION with Controller C on its PRIMARY TARGET, `mistakeIntelligence.ts`. SIXTH TIME THE DISJOINTNESS ASSUMPTION HAS BEEN WRONG IN THIS ARC.** **NEXT, RULED WITH ITS REASON: C's `MI-INTAKE-FILTER` merges FIRST, THEN U3, NOT MERGED INTO ONE LANE** — *MI-INTAKE is one predicate at `:147`; U3 is ~52 sites across 19 files; merging makes a small verifiable change hostage to the largest lane of the arc.* ★★ **CARRY THE SATURATION CAVEAT OR A READER TAKES AN INERT SURFACE FOR A FAILED LANE: three clauses in `weakAreaAggregator.ts` fire on ABSENCE against a threshold of 5 and the mastery store has NO LIVE WRITER ⇒ ALL 26 CHAPTERS QUALIFY FOR EVERY STUDENT; the weak-area list is a CONSTANT today, and NOBODY MAY LIVE-VERIFY U3 BY LOOKING AT IT.** ⚠ **COUNTS READ FROM TRUNK'S OWN CI RUN, NEVER HARDCODED: vitest `145 files / 1882 tests`; root matrix `30 suites / 206 checks`; ops matrix `8 suites / 24 checks`.** **`[FU-DPDP-GUARDIAN-CONSENT]` is STILL UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-20 (post-**WAVE MI-INTEGRITY-6**, docs-only lane `HANDOFF-MI6`. Trunk `62078cb8` — ⚠ **trunk did NOT move during this wave; `62078cb8` is `#689`'s merge commit and no product code landed.** **ONE BUILD LANE RUN TWICE + ONE READ-ONLY SCOUT + TWO LANES THAT RETURNED HOLD WITH ZERO FILES — FOUR UNITS, ONE PR, AND IT IS A DRAFT.** ⚠⚠ **THIS WAS A DIAGNOSIS WAVE, NOT A CODE-DELIVERY WAVE.** ⛔⛔ **`83BC0AEE0189` IS A DEAD SPEC HASH AND IT STOOD ON TRUNK AS THE THING TO DO NEXT — THE LIVE SPEC IS `41C887056BB8`.** It survives at FOUR sites in THREE files, all inside dated entries deliberately left unedited; **the banner at the top of this file supersedes all four.** ⚠⚠ **AND THE FIVE-SURFACE LIVE-VERIFY IS NOT "IN PROGRESS" — IT IS COMPLETE, 6 OF 8 PASS.** **Test 1 passes: the departure fired, the steps below were zeroed, and the coaching line NAMED it — the paper that started this arc now grades the way the owner would.** ⚠ **8a and 8b FAILED, both on Path B, both inside the draft `#690`** — and **the owner has RETRACTED his own 8a ruling: a wrong substitution is `calculation`, not `silly`; Path A's `:1060` was right all along.** ★★★ **THE ARC'S CLOSING LESSON: A CORRECTION LANDED IN THE CODE AND NEVER REACHED THE ARTEFACTS THAT *JUDGE* THE CODE** — "unbalanced equation = `presentation`" was written in `graderEval.cjs:73-79`, the spec's §3 case 2 AND **the owner's own §5 live-verify checklist**, while trunk said `conceptual`/`calculation` ⇒ **his checklist would have made him read correct output as a failure and `graderEval` would have agreed with it — two independent instruments confirming each other and both wrong.** **§5 is corrected; `graderEval.cjs` IS NOT — fix D1 BEFORE the next live-verify or it reports a false regression.** `[FU-CORRECTION-2-NOT-PROPAGATED-TO-JUDGING-ARTEFACTS]` ⚠⚠ **FOUR OF FIVE STAGED SPECS FAILED THEIR OWN PREMISE GATE** — three malformed evidence cells and one DEAD BASE SHA — `[FU-SPEC-AUTHORING-LEDGER-DEFECTS]`. ★★★ **AND THE GATE ITSELF IS DEFECTIVE: `premise_ledger_check.mjs` resolves anchors against WHATEVER TREE YOU STAND IN and NEVER compares it to the ledger's declared Base SHA** ⇒ **a spec anchored to a dead SHA PASSES CLEANLY if gated in a tree at that dead SHA, which is exactly how `STUB-503`'s defect survived authoring.** `[FU-PREMISE-GATE-IGNORES-DECLARED-BASE-SHA]` **NEXT: merge `#690` (DRAFT — re-derive with `gh pr view 690`), then the CORRECTED three-paper chemistry live-verify; `QP-GRADEDCOUNT` is the only clean dispatch-ready spec; `STUB-503` is BLOCKED on a dead base SHA and re-anchoring is the OWNER's.** ⚠⚠ **THIRTEEN OWNER DECISIONS ARE OWED, NOT EIGHT — `SCOUT-CT-PANEL`'s four were missing from the controller's closing board and `EVAL-HARNESS` owes a fifth.** **`[FU-DPDP-GUARDIAN-CONSENT]` is STILL UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-19 (post-**WAVE MI-INTEGRITY-5**, docs-only lane `HANDOFF-MI5`. Trunk `caed0e1f` — ⚠⚠ **`ffd352fb`, `1af3637a`, `3d22ff88` AND `fe74a09e` ARE ALL DEAD AS BASE SHAs**; trunk moved FOUR times inside one wave. **THREE BUILD LANES + ONE READ-ONLY SCOUT + TWO IN-BRANCH CORRECTIONS; `#687`, `#682` AND `#688` ALL MERGED — FOUR UNITS ON THREE PRs.** ⚠⚠⚠ **THE ARC IS NOT CLOSED. THE CODE IS COMPLETE AND THE ACCEPTANCE TEST IS A FIVE-SURFACE OWNER LIVE-VERIFY THAT IS IN PROGRESS — no gate in this repository can produce that evidence, and nothing here may be read as "the grader is fixed".** ★★★ **THE FINDING OF THE ARC: a rule written on the SINGLE-QUESTION path and absent from the STRUCTURED one, FOUND FOUR TIMES, FOUR DIFFERENT KINDS — a FIELD (`isDeparture`), a CALLER (C&I multi-question), an INSTRUCTION (the subject checklist), a CLAUSE (the units rule). THAT IS NO LONGER A BUG; IT IS A STRUCTURAL PROPERTY OF `checkSolution.cjs`, AND IT IS THE EVIDENCE BASE FOR U8.** **NEXT: `SUBJECT-RULES-PORT` (U8) — spec staged `83BC0AEE0189`, now the LARGEST remaining grader defect and carrying the crossed-out-attempt inventory with it — then `STUB-503` (`4EA889565A54`); both `server/`, both unblocked now `#688` is on trunk.** ⚠ **U4 TAXONOMY is WITHDRAWN AS SPECCED** — a code-only U4 is INERT because the taxonomy lives in the PROMPT, and it is blocked on ONE unambiguous owner sentence: **the repo's D1 clause parses two opposite ways and BOTH were measured, 25-of-25 agreeing under one reading and 0-of-25 under the other.** ⚠ **U4/U5/U6 dispatches MUST state that `verify-production-build.mjs` does NOT run in CI and must be run LOCALLY and quoted.** ★★ **Record item (a) DISCHARGED — Wave MI-INTEGRITY-3's record is reconstructed and its stated gap is closed; a "NOTHING LANDED" ruling is true at an instant and DECAYS.** ★★ **Record item (b) DISCHARGED BY CONSTRUCTION — `DECISION_LOG.md` was named in the allowlist before the lane started.** **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-18 (post-**WAVE MI-INTEGRITY-4**, docs-only lane `HANDOFF-MI4`. Trunk `ffd352fb` — ⚠⚠ **`c4c0c448` IS DEAD AS A BASE SHA**. **THREE LANES + ONE SCOUT; `#684` AND `#685` MERGED, `#682` STILL A DRAFT.** ★★★ **THE ARC IS NOT CLOSED: `isDeparture` is set only inside `handleCheckSolution`, so RULE 5, THE DEPARTURE CAP AND `mistakeSummary.departure` ARE ALL DEAD ON CHAPTER TEST, WORKSHEET AND FULL MOCK — everything this arc built and everything the owner live-verified has run on ONE SURFACE OUT OF FIVE.** **NEXT: `DEPARTURE-DEAD` — spec staged, 13424 B, `3EF6C3F7D800` — IT RUNS ALONE**, carries **TWO STOP CONDITIONS (P5, P6)**, and its line numbers **have almost certainly moved** because its premises sit in `checkSolution.cjs`, the file `#685` just changed — **rot mode 1, EXPECTED, NOT A STOP; locate by TEXT.** Then the **`gradedCount` comment lane** (`#682`'s merge precondition), then **`STUB-503`**. ★★★ **NEW DEFECT CLASS: a spec whose allowlist cannot reach the data its own ruling requires — BEFORE WRITING AN ALLOWLIST, NAME THE FILE THAT HOLDS THE DATA, NOT THE FILE THAT HOLDS THE SYMPTOM.** ⚠ **`#681` reaches `handoff/` for the first time in this cycle** — Wave MI-INTEGRITY-3 closed without a handoff PR. **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-15 (post-**WAVE QR-UPLOAD** + **WAVE MI-INTEGRITY-2**, docs-only lane `HANDOFF-MI2`. Trunk `e077b3a3`. **EIGHT LANES, ONE PRODUCT CHANGE — `QR-A` / `#679`, merged and owner-LIVE-VERIFIED on all six tests: a student can crop the photo before it is sent.** Everything else across both waves **stopped before editing a file**. ★★ **TAX-A failed its shape check with every claim TRUE; GRD-1v2 passed its shape check with five claims FALSE** — the checker and the truth of a premise are INDEPENDENT PROPERTIES. **MI-INTEGRITY-2 is NOT CLOSED**; `TAX-A` needs RE-SCOPING (**55 sites, not ~13**) and `GRD-1v2` needs re-aiming with R1/R3 folded in — both are the cofounder's action. ⚠⚠ **DO NOT SPEC A FOURTH DIVERGENCE MECHANISM** — three have been argued from source and **none checked against what the grader was actually sent**; capture the two prompts on the DEPLOYED product first. **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-13 (post-**WAVE OPS-1**, docs-only. Trunk `6de74d3f`. **WAVE OPS-1 — CLOSED. All twelve PRs on trunk.** ⚠⚠ **PROVISIONING `tutor_cache` OR `step_solutions` MAKES #671's CRASH PATH REACHABLE — read the warning at the top of this file before provisioning any database table.** **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.**)
# Previously: 2026-08-11 (post-**WAVE ME-C** + the close of **WAVE CLOSEOUT**, docs-only. Trunk `9682ba02`. **`/me` IS REBUILT AND ON TRUNK** - `#655` shipped the v7.1 page: a four-segment marks bar, the concepts costing the most, and a Topic Hub that opens on the exact concept. **All four CLOSEOUT lanes merged** - `#651`/`#652`/`#653`/`#654`. **`expectedMarks` IS STILL DORMANT** - the brief predicted two dormancies would end and only `?concept=` and `mistakeRetry` did. **`ProgressWindowArc` is now the `MentorSolveDrawer` shape: zero mounts, live suite.** **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.** Two live-verifies OWED.)
# Previously: 2026-08-09 (post-**WAVE CLOSEOUT**, lane `HANDOFF-CATCHUP`, docs-only. Trunk `eeafb99b`. **THE PREVIOUS BLOCK IS WRONG, NOT MERELY STALE:** `#647` and `#649` **ARE** on trunk - both merged BEFORE `#650`, which says they are drafts. **The DPDP code IS running in production** - `#644` landed, the gateway boots, and `#646` gave it a student-facing surface on `/me`. Wave DPDP-B's close-out existed on ONE DISK and is now archived. **`ME-2` is the next lane and carries THREE hard constraints, one of them a privacy regression risk.** `SUPPLY-2` is UNBLOCKED and is the DPDP arc's last lane.)
# Previously: 2026-08-09 (post-**WAVE ME-B**: `#647` TOPICHUB-1 + `#649` RETRY-1, **BOTH OPEN DRAFTS WITH GREEN CI AND NEITHER ON TRUNK** - `gh pr ready` is the owner's step. Trunk `376e30b0`, which moved FOUR times during the wave. `ARRIVAL-1` returned BLOCKED with ZERO FILES and that was correct. **`ME-2` was NOT STARTED and passes whole to Wave ME-C.** **THREE consecutive concept resolvers were specified and all three were wrong**, caught only because each was handed on flagged UNVERIFIED. **`#647` is a CONSUMER WITH NO PRODUCER - if `ME-2` does not ship, it is dead code.**)
# Previously: 2026-08-09 (post-**WAVE DPDP-A**: #640 · #639 · #638, three lanes + two read-only scouts. Trunk `6f7da56e`. 🛑🛑 **`#638` IS MERGED AND CANNOT DEPLOY** — production serves the `#639` build; the `#638` boot crashed on an undeclared `tsx` and Railway rolled it back. **DPDP-B's FIRST lane is that fix, ahead of `EXPORT-1` and `SETTINGS-1`.** Every DPDP-A lane disproved a premise of its own dispatching document, two of them the controller's own. **ONLY A BOOT PROVES IT RUNS.**)
# Previously: 2026-08-09 (post-**WAVE ME-A**: #634 · #641 · #637 · #636, four lanes + two scouts, plus the four commits already unrecorded when it opened — #629 · #630 · #632 · #631 · #633. Trunk `e8f89863`. FOUR open PRs, none of them ME: #638/#639/#640 are the DPDP arc's live drafts, #635 is the owner's ops-docs PR. Every ME-A lane disproved part of its own spec. **Wave ME-B opens with `ARRIVAL-1` + `RETRY-1` under a FRESH controller; `ME-2` is Wave ME-C.**)
# Previously: 2026-08-07 (post-**WAVE 5F**: #619 · #620 · #625 · #621 · #626 · #627, four lanes. Trunk `fbfb57fa`. ZERO open PRs. Typed grading LIVE-VERIFIED end to end, including the control. **Wave 5G opens with `ME-PROGRESS`.**)



## 2026-08-24 — NEXT ACTION: **`MI-INTAKE-FILTER` MERGES FIRST, THEN `TAXONOMY-3BUCKET` (U3). ⚠ THEY DO NOT MERGE INTO ONE LANE, AND THE REASON IS PART OF THE RULING.**

**Trunk `deddf595da87f3f5ef871ac3473c0925d5ddd93a`** — re-derive it with
`git ls-remote origin base/approved-thru-437`, never from a document.
**`#694` (`fd85835e`), `#695` (`6260db7c`), `#696` (`f75e8356`) and `#697` (`deddf595`) are ALL on
trunk.** ⚠ **Trunk moved FOUR times across Waves MI-INTEGRITY-7 and -8. Every base SHA before
`deddf595` is DEAD.**

### ⛔ 0 — TWO STATEMENTS ON TRUNK THAT THIS ENTRY SUPERSEDES

1. ⚠⚠ **`NEXT_ACTION.md`'s standing banner says *"STUB-503 IS BLOCKED, NOT READY"* and points at
   `#690` as a DRAFT.** **Both were true on 2026-08-20 and are false now.** `#690` merged as
   `40e7f505`; `STUB-503` merged as `#695` / `6260db7c`. **The banner is left unedited — a dated
   instruction is evidence of what was known when — and a new banner at the top of this file
   supersedes it.**
2. ⚠⚠ **Any statement that Controller A's work is not on trunk is FALSE.** A's own close-out says
   *"NOTHING OF MINE IS ON TRUNK"* and lists A3 as `NOT PUSHED`. **Both its PRs merged.**
   ⇒ ★ **Derive a lane table from `gh pr view <n> --json mergeCommit` and `git log -- <path>`, never
   from a close-out.**

### 0a — ⚠⚠⚠ **A LIVE STUDENT-FACING DEFECT THAT BELONGS TO NO LANE. READ IT BEFORE PLANNING ANYTHING ELSE.**

> ## `[FU-DAILYMIX-DEAD-BUTTONS]` — **SIX LIVE BUTTONS TO A SEVERED PAGE**
> **`Dashboard.tsx:314` · `:317` · `:323` · `:665` · `:738` · `DailyMixPreview.tsx:36`** navigate to
> `/daily-mix`, **which has no Route** (`App.tsx:1027-1030`). **A student clicks and is bounced home
> by the catch-all.** ★★★ **THE PAGE WAS SEVERED; THE BUTTONS WERE NOT.**
> ⚠ **Live on trunk today. Student-facing. Owned by NO lane and named in NO spec.**
> *(Controller C, MI-RECOVERY-SCOUT. LANE-REPORTED via C; not re-measured by the handoff lane.)*

### 0b — ⛔ **FIVE OWNER DECISIONS BLOCK CONTROLLER C's WAVE FROM LANDING. TWO STUDENT-FACING FIXES ARE BUILT AND GREEN, WAITING ONLY ON A RULING.**

**Nothing of C's is on trunk** — verified by C with `git ls-remote --heads origin 'refs/heads/lane/*'`
= 0 and `rev-list --count deddf595..HEAD` = 0 on every worktree. **These are decisions, not merges.**

1. **`WEAK-AREA-SATURATION`: commit + push?** *(C recommends YES.)* It removes both mastery clauses.
   ★ **The lane re-derived the owner's own figures and found them understated and his line numbers
   all one low.**
2. **`MI-INTAKE-FILTER` P5** — four consumers sum `marksDeducted` into student-visible numbers, but
   **all four are provably invariant** (three re-filter `marks > 0`; the fourth adds zero as a no-op).
   ★ **The stop condition fired on its letter, not its substance, and the lane escalated rather than
   decide — correctly.** ⚠ **The defect it fixes is LARGER than specified: `stepDetails` was always
   empty for EVERY objective question, right and wrong alike** — and it closes a defect
   `handoff/SURFACE_TRACKER.md:189-191` **already records as unfixed and belonging to no lane.**
3. **`EVAL-PARITY`: which of the 16 rules port?** Four are flagged arguable as path-specific.
4. **`EVAL-PARITY`: behavioural invariants, or numeric marks?** *(Already owed at `CURRENT_STATE:183`.)*
5. **`EVAL-PARITY`: may `checkSolution.cjs` gain EXPORT LINES ONLY?** It is FORBIDDEN. ⚠ **The
   constants are NOT closure-sealed as the spec, the harness header and the controller all assumed** —
   11 are module-level and merely unexported. **This is the difference between importing one source
   of truth and authoring a fourth drifted copy.**

⚠⚠⚠ **AND THE ONE THAT BLOCKS ANY GRADER BASELINE:** `[FU-EVAL-PROMPT-PARITY-8-OF-16]` — **the eval
harness sends 8 prompt rules; the shipped route sends 16.** Per the shipped code's own comment, the
missing **rule 16 (`SCHEME_ASSESSMENT_DIRECTIVES`) is the rule the owner's live-verify failed on.**
⇒ **A number from this harness measures a different grader than the one students meet. Do not
commission a grader baseline until this closes.**

⚠ **`EXPORT-PROMPT` IS REINSTATABLE AND CHEAP.** The owner has recorded its withdrawal as resting on
a **false premise** — see `CURRENT_STATE.md` §3. **It is export lines, not a refactor.**


### 1 — DO THIS FIRST: **`MI-INTAKE-FILTER` (Controller C). ONE PREDICATE.**

**`lazytopper/src/services/mistakeIntelligence.ts:147`.** It merges **before** U3, and the reason is
a ruling rather than a preference:

> **MI-INTAKE is ONE predicate. U3 is ~52 sites across 19 files. Merging them makes a small
> verifiable change hostage to the largest lane of the arc. MI-INTAKE lands fast, and U3 then
> re-anchors against a SETTLED tree rather than Controller C rebasing onto a 19-file change.**

⚠ **`WEAK-AREA-SATURATION` names `lazytopper/src/App.tsx`, which `CLAUDE.md` §4 lists as globally
forbidden unless explicitly scoped.** **It was checked and it is already handled** — cited as
**READ-ONLY EVIDENCE** in P4 and listed in **FORBIDDEN** at §1. **Edit forbidden, citation allowed.**
★ *A spec naming a globally-forbidden file anywhere still deserves the check.*

### 2 — THEN `TAXONOMY-3BUCKET` (U3) — **SPECIFIED, REPAIRED, AND NOT BUILT**

**Spec: `C:\Projects\LT-specs\MI-INTEGRITY-3\TAXONOMY-3BUCKET.md` — `15547 B / 5D4DC3B95304`.**
⚠⚠ **`168944EC3C03` AND `70CD15ED1062` ARE DEAD HASHES. Measure with `Get-FileHash` before
dispatching — that discipline is what caught the dead `C4D76F04B23B` and `83BC0AEE0189`.**

**WHY IT STOPPED:** a **hard collision with Controller C on U3's PRIMARY TARGET**, verified by command
rather than accepted. **`mistakeIntelligence.ts` is BOTH C's `MI-INTAKE-FILTER` target (`:147`) AND
U3's P1 weak-area bridge (`:272`)** — the single condition the whole three-bucket ruling turns on —
and **`mistakeInsightsService.ts` is a second overlap.** ⇒ ★★★ **SIXTH TIME THE DISJOINTNESS
ASSUMPTION HAS BEEN WRONG IN THIS ARC, AND THE FIRST THAT WOULD HAVE COLLIDED ON A LANE'S PRIMARY
TARGET.** The territory sentence *"C: `src/services/`; B: `src/components` + `src/pages`"* **was not a
partition of the work.**

**THE FOUR REPAIRED DEFECTS, ALL ACCEPTED BY THE OWNER:**
- **D1 — the carve-out was ROTTED: `:1159`-`:1161` OUT, `:1162` IN.** ★ **The rot PREDATES `#695`
  entirely; `#695` IS EXONERATED**, and the controller's attribution of the drift to it was disproved
  by the lane it dispatched. ⚠ **Root cause: the spec's §0 LEDGER was re-derived and the carve-out is
  PROSE IN §2 — and NO GATE READS PROSE.** `[FU-PREMISE-GATE-BLIND-TO-PROSE-ANCHORS]`
- **D2 — a SECOND discriminator copy at `:1758`-`:1761`, `:1761` carrying the IDENTICAL narrowed-
  presentation text that justified `:1162`. BOTH are now in scope.** Editing one alone ships **two
  contradictory definitions in one file** — the exact split-brain the lane exists to end.
- **D3 — §2.6's site set was INCOMPLETE.** The spec now tells the lane **not to treat even the
  corrected list as complete.** Report every site found.
- **D4 — THE SPEC NAMES NO TEST FILES, ONLY A COUNT.** ⚠ **Do not carry "5 test files, NAMED" from
  any earlier summary — it is false.** The lane named **≥7** itself, including the CONTROL and a
  **negative assertion (`gradedSheet.test.tsx:356`) that could pass VACUOUSLY.**

**THREE MEASURED FACTS THE NEXT LANE INHERITS:**
- ★★ **ALL FIVE `fourType` BUILDERS ARE PARTITION-NEUTRAL. THE OLD PARTITION LIVES IN THE CONSUMERS**
  — **`careless = silly + presentation` is RECOMPUTED INDEPENDENTLY IN NINE SURFACE FILES.** **That is
  where the work is, and it is bigger than "five builders" implied.**
- **P6 measured ≈52 sites / 19 files with its ruler STATED.** The **file count agrees exactly** with
  the confirmed 19; the site count differs 52 vs 38 **definitionally, not factually.**
- **P7: CONFIRMED as fact, REFUTED as consequence.** Assignment is prompt-only, but **the spec's
  *"⇒ a `src/`-only change is INERT"* conflates ASSIGNMENT with PARTITION** — the bridge is in `src/`
  and changing it is not inert. **Independently corroborated from a different base SHA. DO NOT
  RE-SCOPE.**

⚠⚠ **BEFORE DISPATCH: re-run the premise gate against THEN-CURRENT trunk**, not against `f75e8356`
and not against `deddf595`. **And locate `:1159`-`:1162` and `:1758`-`:1761` BY TEXT** — the carve-out
is prose, which no gate checks.

⚠ **`lane/taxonomy-3bucket` is held by a stale worktree at `62078cb8`. OWNER RULED: DELETE it —
remove, do not rename.** ★ **A controller or lane never deletes a branch unasked; this line is the
authorisation, recorded because an authorisation living only in a chat message is a ruling with no
artefact.**

### 3 — ★★ THE SATURATION CAVEAT — **CARRY IT IN THESE WORDS OR U3 LOOKS LIKE A FAILED LANE**

**Re-partitioning will NOT change which topics a student is told they are weak at.** ⚠⚠ **MEASURED
NUMBERS, corrected before merge from Controller C's close-out — the figures first written here were
RELAYED, and C's own lane re-derived them and found the defect WORSE than counted.** The qualifying
gate is **`confidenceScore > 5` at `weakAreaAggregator.ts:161`** (**the owner's clause line numbers
were ALL ONE LOW**); **THREE OF SIX** clauses fire on **ABSENCE**, not three of three; and ⚠ **the
writer is NOT absent — it is `DailyMixPage.tsx:102-103`, a page with NO ROUTE**
(`App.tsx:1027-1030`, severed). **A NEW student scores 45; a PERFECT-RECORD student scores 30. Both
against a threshold of 5.** ⇒ **ALL 26 CHAPTERS QUALIFY FOR EVERY STUDENT, PERMANENTLY.**

★ **U3 is NOT wrong** — nine consumer files and the three student-facing headings all still matter.
⚠⚠ **BUT NOBODY MAY LIVE-VERIFY U3 BY LOOKING AT THE WEAK-AREA LIST.** **This must be in the lane's
brief.**

**The three headings U3 carries, and they are a CORRECTION, not a redesign** — the current copy is
deficit language the locked D-PROG doctrine already forbids:

```
"Marks to gain - learn this"             (conceptual)
"Marks to gain - the quickest wins"      (presentation)
"Marks to gain - you already know this"  (calculation + silly)
```

⚠⚠ **Me/Progress renders TWO headings today, one of them *"Careless mark-loss — not a weakness"*.**
⇒ **A three-bucket ROUTING under a two-heading PAGE would route `presentation` into weak areas
BENEATH A HEADING SAYING IT IS NOT ONE** — the split-brain in the COPY layer rather than the DATA
layer, **invisible to every data-level test.**

### 4 — THE REST OF THE ORDERED BOARD

- ⚠ **`[FU-READ-SHEET-TWO-PATTERNS]`** — the convergence `#696` deferred. **It is LARGER after `#696`
  than before it, and that was CHOSEN, not overlooked.**
- ⚠ **`[FU-DELETE-UNREACHABLE-STUB-FABRICATORS]` MUST CARRY THE `§18.4` UPDATE IN ITS OWN SPEC.**
  `§18.4` currently asserts the fabricated literals are **STILL PRESENT**, so a lane that deletes only
  the fabricators **turns CI red.** ★★★ **A marker written INSIDE the thing being deleted vanishes at
  exactly the moment it is needed** — the warning has to live in the SPEC of the deleting lane.
- **`[FU-SHEET-DORMANT-NO-CONSUMER]` stays open** — `#682` is on trunk, but on trunk is not
  triggered; the wiring still needs `aiClient.ts` and `DesktopCheckImprovePage.tsx`.
- 🛑 **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.** Unchanged by these waves.

### 5 — ★★★ THE INSTRUMENT WARNINGS EVERY LANE NEEDS BEFORE ITS FIRST COMMAND

- ★★ **A PIPED GATE ALWAYS REPORTS PASS.** `$?` after a pipeline is the **last** element's status, so
  `pnpm run <gate> | head -20` is **exit 0 unconditionally.** **RUN GATES UNPIPED**, or quote
  `${PIPESTATUS[0]}`.
- ★★ **`git diff` EMPTY IS THE WRONG RESTORE PROOF ON A BUILD LANE.** The tree legitimately holds
  changes, so it can never be empty and **can never detect a failed restore. Use SHA IDENTITY back to
  the pre-mutation baseline.** **Owner-ruled INTO `ops/AGENT_STANDING_RULES.md`.**
- ★★ **`tsc -p tsconfig.app.json` IS BLIND TO `server/**/*.cjs`.** For server work the load-bearing
  gate is `node --test`, never `tsc`.
- ★ **The rollup pin `4.59.0` IS CORRECT and the Windows workaround works — measured by three lanes.**
  ⚠ **A previous carry-forward called it stale. That was a controller's error, from hardening a peer's
  inference into an imperative without running the one-line command. Withdrawn.**
- ⚠ **COUNTS GROW — READ THEM FROM THE RUN.** At `deddf595`: vitest **145 files / 1882 tests** · root
  matrix **30 suites / 206 checks** · ops matrix **8 suites / 24 checks**. **NEVER HARDCODE.**
- ★★ **A CONFIRMED EXPECTATION AND A VERIFIED FACT LOOK IDENTICAL IN A REPORT AND ARE NOT THE SAME
  THING.** Measured rows handed to a lane are **not a licence to skip the check** — hold it to
  locating by TEXT and reporting what it finds anyway.
- ★★★ **AND THIS, VERBATIM:** *"Writing line numbers I already know will be wrong is exactly the
  rot-mode-5 behaviour this wave has caught four times. **The brief gets written when its base
  exists.**"*

### 6 — STANDING, UNCHANGED

- **`CLAUDE.md` §3 WINS: ASK before commit AND before push.** Lane asks controller → controller asks
  owner → owner approves → **THEN** the lane pushes. ⚠ **Until this is in
  `ops/AGENT_STANDING_RULES.md` it is a ruling in a state file and the next controller inherits a
  practice again.**
- ⚠ **`CLAUDE.md` §10 names SIX handoff files and there are SEVEN.** **Name `handoff/DECISION_LOG.md`
  explicitly in every handoff dispatch.** `[FU-CLAUDEMD-S10-OMITS-DECISION-LOG]`
- ⚠ **`ops/CONTROLLER_SUBAGENT_MODEL.md` still says `check:mojibake` is "structurally blind to
  `handoff/`". IT IS NOT** — it is REPORT_ONLY there and scanned every run. **The erratum is the
  owner's to commission.**
- ⚠ **THREE CONTROLLERS, ONE HANDOFF LOCK.** **Check `gh pr list --state open` as a COMMAND
  immediately before pushing a handoff** — force-merging two handoffs through the GitHub UI has
  silently preserved stale content over corrections on this repo before.
- ⚠⚠ **PROVISIONING `tutor_cache` OR `step_solutions` MAKES `#671`'s CRASH PATH REACHABLE** — the
  warning near the top of this file still stands, unchanged by these waves.


## 2026-08-20 — NEXT ACTION: **MERGE `#690`, THEN RUN THE *CORRECTED* THREE-PAPER CHEMISTRY LIVE-VERIFY. ⚠ FIX THE JUDGING ARTEFACTS FIRST OR IT REPORTS A FALSE REGRESSION.**

**Trunk `62078cb896885c94a68ab5366bdec22a45483801`** — re-derive it with
`git ls-remote origin base/approved-thru-437`, never from a document.
⚠ **Trunk did NOT move during Wave MI-INTEGRITY-6. `62078cb8` is `#689`'s merge commit and is still
trunk at the close. The wave changed no product code on trunk.**

### ⛔ 0 — THE TWO FALSE STATEMENTS THIS ENTRY SUPERSEDES

**`#689` merged as-is and two of its sentences became false while the owner ran his uploads.**

1. ⚠ **THE FIVE-SURFACE LIVE-VERIFY IS NOT IN PROGRESS. IT IS COMPLETE — 6 OF 8 PASS.** Every
   "pending"/"in progress" statement below this line, and in `CURRENT_STATE.md`, `SESSION_LOG.md` and
   `IMPLEMENTATION_ROADMAP.md`, is **superseded.** Those blocks are **left unedited on purpose.**
2. ⛔ **`83BC0AEE0189` IS DEAD. THE LIVE SPEC IS `41C887056BB8`.** See the banner at the top of this
   file. **FOUR sites in THREE files, not the two originally reported.**

### 1 — DO THIS FIRST: **THE JUDGING ARTEFACTS ARE WRONG AND THEY WILL LIE TO YOU**

> ★★★ **A CORRECTION LANDED IN THE CODE AND NEVER REACHED THE ARTEFACTS THAT *JUDGE* THE CODE.**

**Trunk's `checkSolution.cjs:1656-1662` says an unbalanced equation is `conceptual`/`calculation` and
explicitly NOT `presentation`. THREE judging artefacts said the opposite:** `graderEval.cjs:73-79`,
`SUBJECT-RULES-PORT.md` §3 case 2, and **the owner's own §5 live-verify checklist.**

⚠⚠ **THE §5 CHECKLIST HAS ALREADY BEEN CORRECTED BY THE OWNER. USE THE CORRECTED ONE.** Three lines,
one per bucket, **the same question** each time:

| submission | shape | expected |
|---|---|---|
| `Zn + HCl -> ZnCl2 + H2` | unbalanced | **`conceptual`** |
| `Zn + 2HCl -> ZnCl2 + 3H2` | tried, miscounted | **`calculation`** |
| `Zn + 2HCl -> ZnCl2 + H2` | balanced, no state symbols | **`presentation`** |

⚠ **`graderEval.cjs:73-79` IS STILL WRONG ON TRUNK.** It is the pre-correction copy — its
`calculation` line is **bare, with no chemistry clause at all.** **Nothing runs it today, so it harms
nobody today** — but **anyone who runs it before D1 is fixed gets the shipped fix scored as a
regression.** `[FU-CORRECTION-2-NOT-PROPAGATED-TO-JUDGING-ARTEFACTS]`

### 2 — THE ORDERED BOARD

1. ⚠⚠ **MERGE `#690`, THEN LIVE-VERIFY IT.** **STATED 2026-08-20 — `#690` is a green DRAFT and NOT on
   trunk. RE-DERIVE WITH `gh pr view 690`; do not trust this line.** Two files, both allowlisted; CI
   fully green on four workflows, logs read. ★ **The 8b re-run is the decisive test.**
   ⚠⚠ **AND KNOW WHAT `#690` CLAIMS: THE INSTRUCTIONS, NOT THE OUTCOME.** Whether the MARK changes is
   **model behaviour that no static gate in this repository can prove.**
   ★★★ **A TEST PROVES THE CODE WORKS · A CHUNK PROVES IT SHIPS · A BOOT PROVES IT RUNS · AND FOR AN
   LLM-BACKED PATH, ONLY A LIVE RUN PROVES THE MODEL OBEYS.**
2. ✅ **`QP-GRADEDCOUNT` IS THE ONLY CLEAN, DISPATCH-READY SPEC ON THE BOARD.** Premise gate **PASS,
   exit 0**, verified at trunk. **It needs nothing.**
3. ⛔ **`STUB-503` IS BLOCKED — DO NOT DISPATCH IT.** Dead base SHA `3d22ff88`; all four anchors fail.
   ⚠⚠ **AND RE-ANCHORING IS NOT THE WHOLE JOB. THE OPEN QUESTION NO GATE CAN ANSWER: are its four
   claims TRUE with stale citations, or did `#688` CHANGE the stub values?** `#688` edited that very
   file. **Its whole premise is a fabricated 70% reaching a student.** If `#688` changed that value,
   **the spec describes a defect that no longer has the shape it claims.**
   ★★★ **THE CHECKER AND THE TRUTH OF A PREMISE ARE INDEPENDENT PROPERTIES.**
4. ⏸ **`TAXONOMY-3BUCKET` — HOLD on 4 owner decisions.** ⚠ **Build from the FIVE EMISSIONS, not from
   `grep -c "fourType:"`** — that ruler returns the right number from the wrong set and **silently
   leaves Worksheet on the old partition.**
5. ⏸ **`EVAL-HARNESS` — HOLD on 5 owner decisions.** ⚠ **The spec's ordering is BACKWARDS. Fix D1
   FIRST** — a baseline taken now bakes in the drift.
6. ⏸ **`SCOUT-CT-PANEL` — PARKED on 4 owner decisions.** ⚠ **This lane was missing from the
   controller's own closing board; do not lose it again.**

⚠⚠ **THE WAVE IS PARKED ON THIRTEEN OWNER DECISIONS, NOT EIGHT.** The controller's closing note said
*"the eight decisions go to the owner in ONE message"* — that counted TAXONOMY-3BUCKET's four and
EVAL-HARNESS's four, **omitted SCOUT-CT-PANEL's four entirely, and dropped EVAL-HARNESS's fifth**
*(behavioural invariants vs the owner's numeric marks — the re-spec's last step depends on it)*.
★ **A DECISION THAT IS NOT ON THE LIST IS NOT GOING TO BE MADE.**

### 3 — ⚠⚠ FOUR OF FIVE STAGED SPECS FAILED THEIR OWN PREMISE GATE. READ THIS BEFORE WRITING ANOTHER.

| spec | gate | failure |
|---|---|---|
| SUBJECT-RULES-PORT | **FAIL** | P3 malformed evidence cell *(prose where `path:line` required)* |
| EVAL-HARNESS | **FAIL** | P1 **bare filename** — the anchor was never resolved |
| TAXONOMY-3BUCKET | **FAIL** | P5 **bare filename** — the anchor was never resolved |
| **STUB-503** | **FAIL** | all four anchors unresolved — **DEAD BASE SHA** |
| QP-GRADEDCOUNT | ✅ **PASS** | — |

**`A BARE FILENAME IS NOT EVIDENCE` is stated in `ops/AGENT_SPEC_TEMPLATE.md` itself.**
⇒ `[FU-SPEC-AUTHORING-LEDGER-DEFECTS]` *(supersedes and retains
`[FU-SPEC-AUTHORING-MALFORMED-EVIDENCE-CELLS]` as its sub-case)*.
⇒ **AT INTAKE, GATE EVERY STAGED SPEC AND COMPARE EVERY DECLARED BASE SHA TO TRUNK — not only the one
being dispatched. Two commands.** `[FU-CONTROLLER-MUST-GATE-ALL-STAGED-SPECS-AT-INTAKE]`

### 4 — ★★★ THE INSTRUMENT WARNING EVERY LANE NEEDS BEFORE ITS FIRST COMMAND

**`premise_ledger_check.mjs --worktree=<path>` resolves anchors against whatever tree it is standing
in and NEVER compares it to the ledger's declared `Base SHA:`.** The field is **parsed and displayed
but not ENFORCED.**

- **FALSE RED** — correct citations, stale worktree ⇒ *"The premise has ROTTED"*, a confident,
  specific, wrong diagnosis. ⚠ **The correct response to a red is to CHECK THE TREE, not to re-cite.**
- ⚠⚠ **FALSE GREEN — a spec anchored to a DEAD SHA passes cleanly if gated in a tree at that dead
  SHA.** ★★★ **That is exactly how `STUB-503`'s defect survived authoring.**

⇒ **CUT YOUR WORKTREE AT THE SPEC'S DECLARED BASE SHA AND RUN THE GATE FROM INSIDE IT.**
`[FU-PREMISE-GATE-IGNORES-DECLARED-BASE-SHA]`

### 5 — STANDING, UNCHANGED

- ⚠ **`[FU-DPDP-GUARDIAN-CONSENT]` IS UNRULED AND LAUNCH-BLOCKING.**
- ⚠ **`tsc` IS INAPPLICABLE TO `server/**/*.cjs`, NEVER "PASSING"** — `tsconfig.app.json` is
  `"include": ["src"]`; `tsconfig.test.json` pulls `.cjs` in via `allowJs` with `checkJs: false`.
  **Nothing collects `graderEval.cjs` at all.**
- ⚠ **THE COUNTS GROW — READ THEM FROM YOUR RUN.** Last read from `#690`'s CI, 2026-08-19: root guard
  matrix **206**, vitest **144 files / 1852 tests**.
- ⚠ **`CLAUDE.md` §10 NAMES SIX `handoff/` FILES; THE HANDOFF IS SEVEN.** **Name
  `handoff/DECISION_LOG.md` explicitly in every handoff dispatch** or its entry goes unwritten.
- ⚠ **VITEST ON THE OWNER'S WINDOWS BOX NEEDS THE STRIPPED ROLLUP BINARY RESTORED** — drop
  `@rollup/rollup-win32-x64-msvc@4.59.0` into `node_modules/.pnpm/rollup@4.59.0/node_modules/@rollup/`,
  then confirm `pnpm-lock.yaml` is unmodified. **`#690` lost time to this; it is written down now.**


## 2026-08-19 — NEXT ACTION: **THE OWNER'S FIVE-SURFACE LIVE-VERIFY CLOSES THE ARC. THEN `SUBJECT-RULES-PORT` (U8).**

**Trunk `caed0e1f04e501dd94c10134ac5f822dcc3351c2`** — re-derive it with
`git ls-remote origin base/approved-thru-437`, never from a document.
⚠⚠ **`ffd352fb`, `1af3637a`, `3d22ff88` AND `fe74a09e` ARE ALL DEAD AS BASE SHAs.**

**`#687` (`3d22ff88`), `#682` (`fe74a09e`) and `#688` (`caed0e1f`) are ALL on trunk**, verified by
**content and ancestry**, not by PR status. **No lane branches remain. `#677` (dependabot, 57 npm
updates) is the only open PR and it merges LAST, when no lane is in flight.**

### 0 — THE ONE THING THAT IS NOT DONE, AND IT IS NOT A LANE

**THE ARC'S ACCEPTANCE TEST IS AN OWNER LIVE-VERIFY ON FIVE SURFACES, AND IT IS IN PROGRESS.**

| # | surface | note |
|---|---------|------|
| 1 | **C&I single question** | ★ **the ONLY control, and the only path that already worked** |
| 2 | **C&I multi-question upload** | ⚠ **a CHANGED surface, NOT a control** |
| 3 | **Chapter Test** | |
| 4 | **Worksheet** | |
| 5 | **Quick Practice batch** | the fifth caller nobody had named |

**On each of the five, all four must hold:** **(1)** a departure is identified · **(2)** the steps
below it are uncredited · **(3)** it is counted ONCE · **(4)** the coaching line NAMES it rather than
saying *"show every step"*.
⚠ **THE SHAPE IS COMPARED, NOT THE MARK** — the questions differ across surfaces.
⇒ **All four true on all five = the arc's acceptance test PASSES.** ★ **No gate in this repository can
produce that evidence. It is the owner's, and it is the only thing that closes the arc.**

⚠⚠ **CONDITION 4 MAY NOT BE CHECKABLE ON ALL FIVE — UNVERIFIED, CONTROLLER INFERENCE.**
`buildCiCoaching` is **named for Check & Improve.** If the coaching line exists only on C&I surfaces,
condition 4 must be scoped to the surfaces that have one. ★ **One cheap read settles it — do it before
starting the verify, not when it stalls half-done.**

⚠ **AND READ `[FU-GRD-DEDUCTION-SUM-NOT-MARKS-LOST]` BEFORE ANY LIVE-VERIFY.** It is carried on this
board precisely because it changes how a mark on screen should be read.

### 1 — `SUBJECT-RULES-PORT` (U8) — **THE LARGEST REMAINING GRADER DEFECT**

**Spec STAGED: `83BC0AEE0189`.** ⚠ **Verify the hash with `Get-FileHash` before dispatch; mismatch is
a HARD STOP.** **Unblocked now `#688` is on trunk** (same file, so it could not run before).

★★★ **WHY IT IS THE ONE.** `[FU-SUBJECT-RULES-SINGLE-PATH-ONLY]`. **The Science checks reach ONE PATH
ONLY** — present in `handleCheckSolution`, **NONE** in `gradeStructuredSet` — ⇒ **five surfaces grade
Science without them**: Worksheet, Chapter Test, Full Mock, Quick Practice **and multi-question C&I.**
⚠⚠ **AND THE MATHS CHECKLIST IS EQUALLY ABSENT FROM PATH B.** The owner verified it himself: grepping
*"terminology, balanced equations"* across the structured path **returns nothing.**

⚠⚠ **U8 IS NOW TWO JOBS, AND THEY BELONG TOGETHER BECAUSE BOTH ARE "WHAT REACHES WHICH PATH" QUESTIONS.**
1. **The P8 port.**
2. **`[FU-CROSSED-OUT-ATTEMPT-PATH-COVERAGE]` — the inventory.** ★★ **A student writes TWO attempts and
   CROSSES ONE OUT.** CBSE ignores struck-through work and marks the surviving attempt. **A
   no-attempt/crossed-out handler already exists SOMEWHERE, and nobody knows whether it reaches both
   paths or what it currently does.**
   ⚠⚠ **FAILURE MODE: a struck-out WRONG attempt beside a CORRECT one could read as a DEPARTURE and
   ZERO THE STUDENT'S CORRECT WORK. THAT IS THE WORST OUTCOME THIS GRADER CAN PRODUCE.**
   ⚠⚠ **AND THE EXPOSURE IS BRAND NEW: `#687` made departures fire on four more surfaces.** Before
   this wave it could only have happened on C&I single-question.
   > ★★★ **OWNER'S REASON FOR MAKING IT AN INVENTORY AND NOT A RULING: IT MUST BE ESTABLISHED BEFORE
   > IT IS RULED, NOT RULED AND THEN ESTABLISHED.**

★ **CARRY INTO THE DISPATCH: assume the single-path shape rather than discovering it.** It has now
been found four times, four different ways. **Telling the U7 lane to treat it as LIKELY rather than
exotic, and to STOP at it, is why this wave has a clean finding instead of a half-built port.**

### 2 — `STUB-503` (U3)

**Spec STAGED: `4EA889565A54`.** `server/routes/checkSolution.cjs` — **same file as U8, so it is
SEQUENTIAL with it, never parallel.** Unblocked now `#688` is on trunk.

### 3 — U4 TAXONOMY — **WITHDRAWN AS SPECCED. DO NOT DISPATCH IT AS WRITTEN.**

**Its own scout corrected two of the three premises in its description.** ★★★ **A CODE-ONLY U4 IS
INERT: the taxonomy is defined in the PROMPT, not in TypeScript.** `checkSolution.cjs` grading rule 3
is what **assigns** a category; the `src/` code only ever **receives** one. **Six prompt restatements,
three separate `VALID_MISTAKE_TYPES` Sets, and two of the prompt copies carry hand-written *"must be
kept in sync"* comments** — the divergence is already known and unautomated.

⚠⚠ **IT IS BLOCKED ON ONE OWNER SENTENCE, AND THE BLOCKER IS AMBIGUOUS ENGLISH, NOT A MISMEASUREMENT.**
> **The repo's D1 clause — *"calculation leaves knowledge gaps"*, the ONLY line in the repo stating it
> — PARSES TWO OPPOSITE WAYS. BOTH readings were measured. 25-of-25 sites agree under one; 0-of-25
> under the other, with 17 explicitly contradicting.**
> **(a) "leaves" = leaves behind / PRODUCES** ⇒ calculation **IS** a knowledge gap.
> **(b) "leaves" = DEPARTS / exits** ⇒ knowledge gaps are conceptual **ALONE**.
> **NEITHER IS A MISREADING.** `[FU-DOCTRINE-ONE-LINER-AMBIGUOUS]`

★★ **THE SPEC MUST SAY WHERE CALCULATION *LANDS*, NOT ONLY THAT IT *LEAVES*** — **8 of the 25 sites
cannot be scoped until it does.** They define only `{silly, presentation}` as careless and never name
calculation, so a **third category** leaves them untouched while the **careless bucket** breaks them.

**U4 SPLITS INTO TWO, OWNER-RULED:**
- **U4a — the PROMPT taxonomy** *(because a code-only U4 is inert)*
- **U4b — the presentation-as-learnable-gap RULING (D7)** ⚠ **D7 collides head-on with
  `tutorSystemPrompt.cjs:221` (*"a careless or presentation pattern is NOT a weakness"*) and with
  `check_improve_convergence_acceptance.mjs:527`, which FAILS if presentation reaches the weak-area
  bridge.** ★ **That is a PRODUCT decision for the owner, not a wiring one.**

★ **THE NOTE THAT MUST SURVIVE INTO U4's SPEC: this wave NARROWED PRESENTATION to "FORMAT ONLY"**, so
the bucket is **smaller and more precisely learnable than when D7 was ruled** — which makes D7 easier
to defend, not harder.

⚠ **DO NOT WRITE U4 AS "DEFINITIONS FIRST, THEN LABELS" — THAT SPLIT IS NOT AVAILABLE.** Six of the
ten unions sit in the SAME FILE as their own label map (two of them **two lines apart**), and **19
`Record<Union,...>` constructs make any membership change a same-PR `tsc` break.**
⚠ **AND A CI GUARD PINS THE MEMBER LIST BY REGEX, so a taxonomy change turns a GREEN GATE RED BY
DESIGN.** That is expected, and a spec that does not say so will read as a regression.
⚠ **PICK THE RULER BEFORE QUOTING A COUNT.** The scout measured **133 sites / 9 groupings repo-wide
across 40 non-test files** and **explicitly declined to call the earlier 55/9 wrong** — *"the
discrepancy is DEFINITIONAL, NOT FACTUAL."*

### 4 — U5 QP-GRADEDCOUNT and U6 EVAL-HARNESS

**U5** — `[FU-QP-STORED-GRADEDCOUNT-SYNTHESISED]` now has **TWO candidate fix shapes**, because
`response.gradedCount` **IS computed at `persistQuickPracticeSession` and then DISCARDED.** ⇒ **an
additive-optional `SessionRecord` field is a second valid fix and is far cheaper than reaching
`perQuestionRef`.** **U5's spec must consider both.**
**U6** — inherits `[FU-GRADEREVAL-SCHEME-LABEL-DRIFT]`: `server/eval/graderEval.cjs:167` is a **THIRD**
scheme site, forbidden to U7 and **now drifted from BOTH production prompts.** ★ *A drifted harness
belongs on the eval-harness lane.*

### 5 — ⚠⚠ A GATE FACT EVERY `src/` DISPATCH MUST CARRY

**`verify-production-build.mjs` DOES NOT RUN IN CI.** Zero hits across a 7,746-line Quality Gate log.
⚠ **`CLAUDE.md` §6 lists it in the required set and §6a describes CI as gating "the full bar", so a
reader would reasonably believe CI runs it. IT DOES NOT — the post-build bundle verifier has never
gated a PR.** ⇒ **U4, U5 and U6 touch rendered output: their reports must STATE this and their lanes
must run it LOCALLY and QUOTE it.** `[FU-VERIFY-PRODUCTION-BUILD-NOT-IN-CI]`

### 6 — THE STANDING CONSTRAINTS THAT DID NOT MOVE

- ⚠⚠ **PROVISIONING `tutor_cache` OR `step_solutions` MAKES `#671`'s CRASH PATH REACHABLE** — read the
  block at the top of this file before provisioning any database table.
- **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.** No agent lane can close it.
- ⚠ **`[FU-GRADER-CROSS-SURFACE-DIVERGENCE]` is CLOSED AS VARIANCE. No lane may propose a fourth
  mechanism.**
- ⚠ **THERE ARE NINE ANCHOR-ROT MODES.** Any spec whose §0c.0 says "six" is stale. **Modes 8 and 9 are
  both invisible to a green gate**: mode 8 resolves to the wrong place, mode 9 fails to resolve to the
  right one. ⇒ **Cite the enclosing function BY NAME, and quote an anchor AS THE SOURCE WRITES IT.**
- ★★ **BEFORE WRITING AN ALLOWLIST: name the file that holds the DATA, not the file that holds the
  SYMPTOM — and name the file that holds the ASSERTION your ruling will break.** Five instances.
- ⚠ **`CLAUDE.md` §10 names SIX handoff files; the handoff is SEVEN.** **Every future handoff dispatch
  must name `handoff/DECISION_LOG.md` explicitly** or its entry goes unwritten again.
  `[FU-CLAUDEMD-S10-OMITS-DECISION-LOG]`

## 2026-08-18 — NEXT ACTION: **`DEPARTURE-DEAD`, ALONE — AND THE ARC DOES NOT CLOSE UNTIL THE OWNER LIVE-VERIFIES THREE SURFACES**

**Trunk `ffd352fb28a9773dcae48ba875316d288dbef5fd`** — re-derive it with
`git ls-remote origin base/approved-thru-437`, never from a document. ⚠⚠ **`c4c0c448` IS DEAD.**

`#684` (CHECKER-FIX) and `#685` (GRD-CLOSE) are **on trunk, verified by content and ancestry.**
`#682` (SHEET-FINISH) is a **green DRAFT that is NOT on trunk** and is the **least urgent merge on the
board** — both symbols it adds are **dormant with zero non-test consumers.**

### THE THREE UNITS, IN ORDER

| # | unit | why now | constraint |
|---|---|---|---|
| **1** | **`DEPARTURE-DEAD`** | the departure feature has **never run** on chapter test, worksheet or full mock | **RUNS ALONE.** Server-side. Collides with `STUB-503`. |
| **2** | **the `gradedCount` comment lane** | `#682`'s **merge precondition** | one line, but a **LANE**, not a controller edit |
| **3** | **`STUB-503`** | **the ONLY grader item after those two** | same file as `DEPARTURE-DEAD` |

**Then the arc closes.** No lane after those three.

### 1 · `DEPARTURE-DEAD` — READ EVERY LINE OF THIS BEFORE DISPATCHING

**Spec staged and hash-verified: `C:\Projects\LT-specs\MI-INTEGRITY-3\DEPARTURE-DEAD.md` — 13424 B,
`3EF6C3F7D800`.** Verify with `Get-FileHash` before dispatch; **mismatch is a HARD STOP.**

★★★ **WHY IT IS THE ONE.** `isDeparture` is set **only inside `handleCheckSolution`**, so
`findDepartureIndex` returns **-1 on the structured path.** ⇒ **RULE 5, THE DEPARTURE CAP AND
`mistakeSummary.departure` ARE ALL DEAD ON CHAPTER TEST, WORKSHEET AND FULL MOCK. ONLY CHECK & IMPROVE
HAS EVER HAD THEM LIVE.** **Until this lands, *"the grader is fixed"* is true of Check & Improve only.**

⚠⚠ **TWO STOP CONDITIONS — CARRY THEM INTO THE DISPATCH VERBATIM:**
- **P5 — the structured prompt is ABSENT.**
- **P6 — a not-found path doing something OTHER than "no departure".**

⚠⚠ **ITS LINE NUMBERS HAVE ALMOST CERTAINLY MOVED, AND THAT IS NOT A STOP.** The spec was written
against `c4c0c448`; **all three of its premises sit in `checkSolution.cjs`, the file `#685` just
changed.** ★ **THAT IS ROT MODE 1 — EXPECTED. LOCATE ANCHORS BY TEXT (`grep -n "<phrase>"`) AND REPORT
WHAT WAS FOUND.** `#681` had already landed **+469 lines** in that same file; `#685` added more.
**Trust enclosing function names, never numbers.**

⚠ **IT RUNS ALONE.** It **changes marks on three surfaces at once, on paths never live-verified**, it
may return BLOCKED, it may need a reissue, and it carries an **owner live-verify cycle on three
surfaces.** **DO NOT DISPATCH IT ON A THIN BUDGET** — *starting a three-surface marks change at ~37%
context is how a controller dies mid-lane.*
⚠ **The merge trade recorded for `#684`/`#685` — scoped local runs plus green CI, no full-matrix
zero-skip lines — WAS A NARROW-BLAST-RADIUS JUDGEMENT AND DOES NOT GENERALISE TO THIS LANE.**

### 2 · THE `gradedCount` COMMENT LANE — `#682`'s ONLY REMAINING PRECONDITION

One comment on the `gradedCount` line in
`lazytopper/src/components/results/scorecardVariants.ts` (branch `lane/sheet-1v4-graded-uniformity`,
`#682`, head `534f4f32`), stating the value is **SYNTHESISED from `questionIds` and WRONG for a
partial session.**

★ **THE REASON, which is the whole point: dormant code with a known defect and NO MARKER is how a
future lane wires it up in good faith.**

⚠ **IT IS A LANE, NOT A CONTROLLER EDIT** — `tsc` on **both** configs, `scope:guard` **PRE-`git add`**,
the scoped suites re-run, and a push to `#682`. *A controller that writes product source has become a
subagent with a plan attached.*
⚠ **DO NOT "FIX" THE DEFECT ITSELF IN THAT FILE.** `SessionRecord` **cannot represent the honest
answer** — no graded count and no unattempted list is persisted; the data survives only in
`SessionPerQuestionPayload` behind `perQuestionRef`, which the variant never receives.
`[FU-QP-STORED-GRADEDCOUNT-SYNTHESISED]` **folds into the QP-HISTORY-HOST lane**, which must touch
`perQuestionRef` for its own download resolver anyway.

### 3 · `STUB-503`

`isStubMode()` must never return a grade. A credential outage returns **HTTP 200 with a fabricated
70%, invented `studentWork` and an invented presentation mistake — and it flows into MI.** It fires at
**THREE sites, not one** ⚠ *(the recorded numbers `:814` / `:1277` / `:1738` are pre-`#685` —
**re-derive them by text**)*. **LATENT**; the credential is confirmed set. **Fix: 503 with an honest
message**, plus a test that stub mode **never returns 200 with `marksAwarded`.**

### ★★★ THE ARC'S ACCEPTANCE TEST — AND NO GATE IN THIS REPO CAN PRODUCE IT

> **THE ARC CLOSES WHEN THE OWNER HAS LIVE-VERIFIED THE DEPARTURE BEHAVIOUR ON CHAPTER TEST,
> WORKSHEET AND FULL MOCK.** Not when the code lands. Not when CI is green.
> **NO GATE IN THIS REPOSITORY CAN PRODUCE THAT EVIDENCE.**

⚠ **AND ON `#685` SPECIFICALLY: EXPECT THE RE-RUN POLYNOMIAL MARK UNCHANGED.** No consumer derives the
mark from `marksDeducted` — the mark is the `marksAwarded` sum. **Only the per-step deduction badges
change.** ★ **Without this correction a correct fix reads as a failed one.** *(The owner corrected his
own live-verify line here.)*

### STANDING DOCTRINE ADDED THIS WAVE

- ★★★ **A SPEC WHOSE ALLOWLIST CANNOT REACH THE DATA ITS OWN RULING REQUIRES.** *The lane never
  discovers it — it either STOPS or SYNTHESISES THE NUMBER AGAIN.* **OPERATIONAL FORM: BEFORE WRITING
  AN ALLOWLIST, NAME THE FILE THAT HOLDS THE DATA, NOT THE FILE THAT HOLDS THE SYMPTOM.**
  ⚠ **DISTINCT from *extent-from-a-sample***: that class is a claim about **how big a set is**; this
  one is a claim about **where a fix can reach.** Owner's words: *"That is my error four times over
  this wave and it now has a name."*
- ★★★ **A CONTROLLER MUST NOT AUTHOR AN ERRATUM.** An erratum **overrides a hash-gated spec**, so its
  authorship must be as traceable as the spec it modifies. **THE OWNER'S RULINGS TRAVEL IN THE
  DISPATCH MESSAGE, NOT IN A FILE** — a dispatch carries no hash and therefore cannot silently
  override a gated spec. **If a ruling needs a file, THE OWNER writes and hashes it.**
  ★★ **A PRECEDENCE CHAIN IS A CLAIM ABOUT WHICH DOCUMENTS ARE LIVE, AND IT GOES STALE SILENTLY** —
  the lane obeying it has no way to check the chain's own currency. **The deeper the chain, the more
  of the board it can freeze.** ⚠ **RETIRED HASHES — IF ANY APPEARS ON A DISPATCH, STOP:**
  `B8B8BED12A44` · `997B3BF05BF1` · `124F50A1064E` · `B0B9B75DE8FF` · `18AABAE9963D` · `543826E76CF9`.
  ⚠ **AND the merged-in-`#681` specs likewise: GRD-CLAMPS · GRD-FINISH · GRD-FINISH-2 · GRD-FINAL.**
- ★★ **ROT MODE 7 — A PREMISE FALSIFIED BY THE LANE'S OWN COMPLETED WORK.** The anchor stays
  byte-identical and merely moves while the **CLAIM goes false by design.** ⇒ **RE-CITATION CANNOT
  REPAIR IT.** Ruling: **finishers gate STRUCTURE ONLY**; §0c.1 carries the verification.
  ⚠⚠ **THE COMMAND IN THAT RULING IS WRONG — FIX IT BEFORE ANY FUTURE FINISHER RUNS
  (`[FU-FINISHER-GATE-WRONG-FLAG]`): `--strict-anchor` only decides whether a MISSING anchor is ERROR
  or WARN. Anchor RESOLUTION is gated by `--worktree`. DROP `--worktree`, NOT `--strict-anchor`.**
  ★ *The rule was reasoned; the mechanism was assumed.*
- ★★ **THE TWO PIPE FIXES COVER DISJOINT HALVES.** Escaped `\|\|` and a **bare `|`** are different
  bugs; **a bare pipe stays a delimiter.** **Anyone treating one as primary and the other as a
  follow-up ships half a fix.** ⚠ **The `\|` rule `#684` now supports is documented NOWHERE in the
  repo** — `[FU-LEDGER-PIPE-ESCAPE-UNDOCUMENTED]`.
- ★★ **IF THE SPEC IS WRONG, THE LANE'S VERIFIED FINDING WINS — AND BUILDING NARROWER CAN BE THE
  RIGHT ANSWER.** `#685` refused a literal rule that **would have discarded honest deductions** and an
  existing test already pinned, built the narrow rule instead, **and added a CONTROL so the narrowing
  cannot later be silently widened.** ★ *Better than asked for.*
- ★★ **A cp1252 CONSOLE RENDERS A CLEAN UTF-8 FILE AS MOJIBAKE — READ BYTES, PRINT CODEPOINTS.**
  Second recorded instance in this project. ⚠ `check:mojibake` is **NOT** *"structurally blind to
  `handoff/`"* — `handoff/` is **REPORT_ONLY: scanned every run, every hit printed, merely not
  enforced.** `ops/CONTROLLER_SUBAGENT_MODEL.md` still carries the false sentence
  (`[FU-MOJIBAKE-HANDOFF-DESCRIPTION-STALE]`). **Do not repeat it.**
- ★ **A GREEN FROM A GATE THAT CANNOT SEE THE CHANGE IS NOT EVIDENCE ABOUT THE CHANGE.** Both
  `tsconfig` files use `"include": ["src"]` and are **structurally blind to `server/**/*.cjs`.**
- ★ **PROVE A MUTATION APPLIED BEFORE ITS RED IS EVIDENCE.** *A mutation that "fails" for a reason
  unrelated to the mutation is as worthless as one that never landed, and more dangerous.*
- ★ **A PIN RE-BASELINED WITHOUT ITS BEFORE/AFTER ON THE RECORD IS INDISTINGUISHABLE FROM A PIN
  QUIETLY DELETED.** State OLD and NEW in full, every time.
- ★ **RUN THE §8 RECONCILE BEFORE EVERY MERGE.** `gh pr view --json files` vs
  `git diff --name-only <merge-base>..<head>`. **`#566` reported 4 files and landed 13 because
  nothing did this.**

### ⚠ HOUSEKEEPING OWED

- **Worktrees to clean:** `C:/Projects/LT-worktrees/checker-fix` (an abandoned prior attempt at a
  superseded base — **do not confuse it with `checker-fix2`**), `C:/Projects/LT-worktrees/checker-fix2`,
  `C:/Projects/LT-worktrees/sheet-finish`, `C:/Projects/LT-worktrees/sheet-1v4`.
  ⚠ `git worktree remove` errors on `node_modules` but **de-registers anyway**; worktree
  `node_modules` may be **JUNCTIONS to main — delete the LINK only, never `rm -rf`.**
- **Wave MI-INTEGRITY-3 has no handoff record and its wave-state archive was never committed.**
  `#681` is recorded in this cycle by SHA and content only. **Do not invent a narrative for it.**
- ⚠ **`#683` and `#677` are dependabot PRs, unrelated to this arc.** Recorded so a next controller
  does not mis-scope them as lane work.

## 2026-08-15 — NEXT ACTION: **REWRITTEN `TAX-A` AND `GRD-1v2` SPECS — AND, BEFORE ANY FOURTH MECHANISM, CAPTURE THE TWO GRADER PROMPTS ON THE DEPLOYED PRODUCT**

**Trunk `e077b3a3`.** `QR-A` / `#679` is merged and owner-live-verified. **MI-INTEGRITY-2 is NOT
closed** — three of its four lanes are blocked upstream, on the cofounder, not on any lane.

| lane | blocked on | whose action |
|---|---|---|
| `GRD-1v2` | R1/R3 folded in + a **re-aimed** spec | cofounder |
| `TAX-A` | a **re-scoped** spec — **55 sites, not ~13** | cofounder |
| `TAX-B` · `SHEET-1v2` | `TAX-A` merging | — |

⚠⚠ **DO NOT RE-DISPATCH `TAX-A` AS WRITTEN. IT NEEDS RE-SCOPING, NOT JUST RE-LEDGERING.** The two
malformed evidence cells are now the smaller problem. At **55 sites across nine groupings** spanning
components, services and pages — **three of them inside `TAX-B`'s file** — **the Phase-1/Phase-2 split
as drawn cannot deliver D1.** And because **every one of the nine groupings encodes
`knowledge = conceptual + calculation`**, owner ruling **D1 has ZERO sites in the product already
agreeing with it**: it is a **behavioural change across nine sites, not a relabelling.**
⇒ **D9 is now empirical rather than asserted** — a presentation-layer regrouping **cannot undo a
routing decision made in a service**, and the label lane cannot make D1 true by construction.

⚠⚠ **DO NOT SPEC A FOURTH DIVERGENCE MECHANISM YET.** ★★ **Three mechanisms have been argued from the
source and NONE has been checked against what the grader was actually sent.** The evidence that would
settle it is a **captured prompt** for each of the two documents, and **no such capture exists in the
repo.** **Mechanism #4 (scheme CONTENT — cache-generated vs bank step weights, feeding rule 8) is a
LEAD, NOT A FINDING**; the scout that raised it said explicitly **"do not spec it on my say-so."**
★ **CAPTURE THE TWO PROMPTS ON THE DEPLOYED PRODUCT FIRST.** *Every genuine defect this project has
found came from a human using the deployed product.*

### STANDING DOCTRINE ADDED THIS PERIOD

- ★★ **SCOUT BEFORE SPEC.** **Any spec asserting more than three repo facts gets a read-only scout
  BEFORE it is written**, not a premise phase after it is dispatched. **It paid for itself on first
  use** — mechanism #3 was refuted at the cost of one read-only scout instead of one lane.
- ★★ **THE CHECKER AND THE TRUTH OF A PREMISE ARE INDEPENDENT PROPERTIES.** `TAX-A` **failed** its
  shape check with **every claim TRUE**; `GRD-1v2` **passed** its shape check with **five claims
  FALSE.** Both directions were measured in one day. **`--strict-anchor` verifies citations, never
  reasoning** — never read a green gate as a true premise, or a red gate as a false one.
- ★★ **A THIRD ANCHOR-ROT MODE: the EVIDENCE-METHOD cell can be rejected on its wording while every
  line and anchor are byte-perfect.** ★ And when it happened, **the gate was RIGHT**: *"consumer
  enumeration by repo-wide symbol grep"* **is** an unearned extent claim — **a grep is not the same as
  opening every consumer** — and the enumeration it demanded, once performed, **confirmed the premise
  fully intact. The premise was true; the proof offered for it was not.**
- ★★ **A FOURTH ROT MODE, for carry-forwards themselves: a claim about a FILE SET is falsified when a
  file in the set is DELETED by an unrelated PR.** See `[FU-HANDOFF-CLAIM-ROT-ON-FILE-DELETION]`.
  **Re-check every claim that names a file when that file is deleted.**
- ★ **A PASSING GATE DOES NOT RATIFY A SKIPPED GATE.** QR-UPLOAD's lane proceeded past a premise gate
  that exited 1. It was flagged, discharged by reading every cited line, and **is not being reverted —
  but it is NOT blessed.** ★★ The contrast came free the same period: **`TAX-A` refused on exit 1 and
  was RIGHT to.** **The merged one is the memorable one, and that is the danger.**
- ★ **`git ls-remote`, never a local ref.** QR-SCOUT's own trunk derivation came back **stale by one
  commit** because it read a local ref — the shared-checkout lag trap, inside a lane that had been
  warned about it.

### ⚠ THE `QR-A.md` SPEC HASH CHAIN — a stopped lane will not find the explanation where it looks

`QR-A.md` **`0641D4BF0CFC`** (8993 bytes, cofounder original, owner-verified) → **`E53284F08419`**
(9008 bytes, controller-edited under owner ruling R2 — **one cell**). Source and the `ops/.specs/` copy
are byte-identical to each other. **A future lane dispatched on the OLD hash will hard-stop and report
— that is the CORRECT, SAFE failure**, the transport check working. It is recorded here and in
`CURRENT_STATE.md` §4 **because the file cannot explain itself.**

### ★★ THE WIRE-2 DORMANCY BLOCK — RESTATED AS REQUIRED

`WIRE-2` (`#621`) **ENDED** the `#578`/`#611`/`#617` dormancy. **Do not restate that trio as dormant.**
**`QR-A` moved no dormancy and MI-INTEGRITY-2 changed no product code at all**, so nothing in this
block moved this period. The full block, including the `#647`/`#655` resolution and every subsequent
amendment, is preserved verbatim in the demoted `[CURRENT]` sections of `CURRENT_STATE.md` and **must
be read there before any lane acts on it.** ★ **CARRY FORWARD VERBATIM NEVER MEANS CARRY FORWARD
UNCHECKED — a carry-forward instruction is itself a claim about the repo and goes stale.**

### STILL OPEN, unchanged by either wave

- **`[FU-DPDP-GUARDIAN-CONSENT]` is UNRULED and LAUNCH-BLOCKING.**
- **`[FU-QR-UPLOAD-REFUSAL-UNREPRODUCED]` is OPEN and unreproduced.** **No lane may build a fix for it**
  until it is reproduced with its wording captured. **"Branch (c)" remains RETRACTED as settled.**
  ⚠ **HEIC is report-only, no lane.**
- **`[FU-BANK-MARKING-SCHEME-COVERAGE]`** — 207 of 401 bank files carry `[N mark]` steps. **Half the
  bank is unanchored.** Authoring work, not code.

## 2026-08-15 — NEXT ACTION: DISPATCH WAVE `MI-INTEGRITY-2` WITH A FRESH CONTROLLER AND REWRITTEN SPECS

**Wave MI-INTEGRITY closed with NO product change.** Three lanes passed their premise gate at exit 0
and then contradicted their own specs at §0c.1. **Every ruling the owner made enlarges its lane**, so
per `ops/CONTROLLER_ADDENDUM_Context_Safeguards.md` §1 this is a **new wave, not a continuation.**

⚠⚠ **DO NOT RE-DISPATCH THE OLD SPECS.** All four are now known-defective at the premise level. The
lanes' findings win; the specs must be rewritten before anything is dispatched.

**The five lanes `MI-INTEGRITY-2` must carry, in this order:**

1. **`GRD-1` (rewritten) — highest value.** Swap the P1/P2 surface labels (`:792` is
   `handleCheckSolution`; `:1208` is the structured grader serving **four of five** surfaces).
   Widen defect (b) to **BOTH** scheme sites (`623/638` **and** `1469/1482`) — clamping one leaves
   QP, Chapter Test, Worksheet and Full Mock unanchored. `ECF_POLICY_V1` rule 2: **positional
   adjacency REJECTED — ask the model for the dependency and FAIL OPEN when absent.**
   **Temperature to 0.** Defect (c) retracted as a mechanism; keep unification **on the
   weaker-block ground only**.
2. **`TAX-1` (rewritten).** `ResultsScorecard.tsx` **joins scope** — §5's own live-verify surface is
   hardcoded there. **All ~13 sites regroup.**
3. **`TAX-2` (NEW).** `mistakeIntelligence.ts:272-277` — the weak-areas bridge.
   *The screen is cosmetic and the bridge is behavioural.*
4. **`SHEET-1`** — after `TAX-1` merges. ⚠ **P7 is STILL UNANSWERED:** does `annotatedSteps` populate
   on `qp:` documents? Proven for `ct:` and `ci:` only. **If QP lacks it, that lane is materially
   larger than specced and must STOP.**
5. **`QR-1` crop (2 files)** — `qrUploadService.ts` + `QrAnswerUploadPage.tsx:99–113`, authorized.
   **Must author the QR path's FIRST assertions before it can mutate one.**
   ⚠ **Do NOT touch `uploadLimits.ts` constants** — `qr_upload_channel_acceptance.mjs:300` goes red.
   **Branch (c) is its own lane, AFTER `SHEET-1`** (it spans five files, one adjacent to `SHEET-1`).

**⚠ OWNER QUESTION OUTSTANDING, and only the owner can answer it:** did the upload refusal he
observed carry a **byte count**? **If it did not, QR-1's branch (b) reopens** and the crop lane's
premise changes.

**Binding on the `MI-INTEGRITY-2` controller before its first dispatch:**
- **Report path is `C:\Users\Chetan\OneDrive\Desktop\diff\Wave MI-INTEGRITY\Report\`** and it must be
  written into every spec's §4 — `[FU-SPEC-REPORT-PATH-UNSTATED]`.
- **Specs travel by `Copy-Item` + `Get-FileHash` only, never a text cmdlet** (cp1252 boundary).
- **Never run `premise_ledger_check --worktree` in the shared checkout** — stale anchors can produce
  a **FALSE RED on a sound spec**.
- **State which PHASE each ownership table describes** — a wave with a sequenced lane has more than
  one, and that ambiguity cost a lane a flag this wave.
- **Both new gate lines apply:** consumer enumeration for every symbol premise; cite the enclosing
  function by name.

---

## NEXT — 2026-08-13 (post-Wave OPS-1). Read this block first.

**Trunk `6de74d3ff799f2faa60cbd3e82664c7e43619701`** — re-derive with `git ls-remote origin base/approved-thru-437`.

```
NEXT, in priority order — all QUEUED, none dispatched:

1. `[FU-TUTOR-CACHE-TABLE-NEVER-CREATED]` + `[FU-STEP-SOLUTIONS-TABLE-NEVER-CREATED]`.
   The wave's largest finding. Two documented caches, neither created, both failing soft,
   both costing a Gemini call on every request. See OPEN_QUESTIONS_AND_FOLLOWUPS.
2. `[FU-OPS-J-NO-STANDING-GUARD-AGAINST-NEW-FLOATING-PROMISES]`. #671 is a POINT fix; nothing
   stops the next one and no gate would see it — tsc does not check .cjs and this workspace
   has no no-floating-promises lint. OPS-J's tripwired scanner exists and is wired to nothing.
3. `[FU-DPDP-GUARDIAN-CONSENT]` vs #667 — owner ruling owed. Launch-blocking.
4. `[FU-PREMISE-ANCHOR-BACKTICK-ESCAPE]` — the gate reports a TRUE premise as ROTTED when its
   anchor holds escaped backticks. The misdiagnosis is the bug, not the rejection.
5. `[FU-SHARED-CHECKOUT-NODE-MODULES-DANGLING]` — four checkouts point into a deleted
   worktree; tsc cannot run in the repo root.
6. `SIGNAL_*` gitignore entry (owner-ruled) · `[FU-OPSD-ESBUILD-KIT-OVERRIDE-ORPHANED]`
   (⚠ pnpm-workspace.yaml:150 esbuild MUST STAY) · `[FU-OPS-DOCS-PR-IS-NOT-A-FULL-BAR-CHECK]`.

DOCTRINE ADDED THIS WAVE — every lane inherits it:
- A STOP condition must quote the text it guards, never paraphrase it.
- An assertion about the repo, in a durable document, must carry the command that
  establishes it. Authors are not exempt; the unledgered-spec STOP binds controller briefs.
- Any tracked-enumerating gate (check:mojibake, test:repo-boundary) is VACUOUS on new files
  until staged. Run after `git add`; prove non-vacuity by the tracked-count delta.
- A docs-only PR does NOT run the full bar. Put [ci-full] in the title or nine gates skip
  and the run is green anyway.
- When relaying a measurement, relay WHERE IT WAS TAKEN.
```

## NEXT — 2026-08-11 (post-Wave ME-C). Read this block first.

**Trunk `9682ba02e135daa98f0db6a30ecfac76652dd226`** — re-derive with
`git ls-remote origin base/approved-thru-437`. ⚠ **The brief that dispatched this handoff quoted
`a18c6e45` and it had already moved** (`#656` merged after dispatch). Re-derive; never inherit.

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## ✅ **A student can now see, on `/me`: where their marks went in a four-segment bar, the concepts costing them most, and a Topic Hub that opens on the exact concept they came for. Both papers separately. In marks, never percentages.**
> ## 🛑 **BUT `expectedMarks` IS STILL DORMANT.** The ME-C brief predicted `ME-2` would end TWO dormancies. **It ended `?concept=` and `mistakeRetry` ONLY** — both proven by differential build against trunk. **Do not let the next document inherit the claim that `expectedMarks` was wired.**
> ## 🛑 **AND A NEW DORMANCY OPENED: `ProgressWindowArc` has ZERO MOUNTS AND A LIVE TEST SUITE** — the exact `MentorSolveDrawer` shape that read as LIVE across six handoff documents.

### 1 — ⚠⚠ OWNER, LAUNCH-BLOCKING AND UNRULED: `[FU-DPDP-GUARDIAN-CONSENT]`

**Class 10 students are minors.** The DPDP arc has now shipped export (`#645`, `#652`), erasure
(`#638`), and the student-facing controls (`#646`) — **and the guardian-consent question has never
been ruled.** This is not an engineering task and no agent lane can close it. It is **legal, and it
blocks launch.** Ruling it is the single highest-value thing the owner can do next.

Alongside it: **`[FU-EXPORT-BLOB-INLINE-LEGAL-CALL]` — must a DPDP export inline the student's
uploaded images at all?** `EXPORT-PERF` was instructed to RAISE and NOT decide it. Still open.

### 2 — TWO LIVE-VERIFIES ARE OWED, AND ONE HAS A TRAP

**`#652` — the DPDP export.** Download `/api/account/export` in production on an account **with
uploaded photos**. ⚠ **Check Railway's active commit FIRST** — a merge is evidence about the
repository, not about the running system. **What a CORRECT result looks like, so it is not misread:**
completes, no 502; `recordsExported` non-zero; **`"complete": false` is CORRECT** (`ok` should be
`true`); **a `207` is the budget working as designed** — read the disclosures and ask for
`LT_EXPORT_BUDGET_MS` to be raised; `locations[]` in map order. Both surfaces, one session carrying
pre-change state.

**`#655` — `/me`.** Open `/me` as a student with graded attempts. Confirm the four-segment bar, the
concept CTAs, and that tapping one **opens the Topic Hub on the named concept** and not on the
chapter. ⚠ Also confirm the **DPDP controls are still there, last on the page, and the confirm
button is clickable** — the portal is load-bearing and a rebuild is exactly when it goes.

### 3 — DECISIONS OWED BEFORE THE NEXT LANE IS SCOPED

1. **`ProgressWindowArc`** — delete, re-home, or overrule marks-only on `/me`? ⚠ **Do not let it sit
   unmounted-but-tested.** A green suite on an unreachable component is the evidence that misleads
   the next reader. `[FU-PROGRESSWINDOWARC-UNMOUNTED]`
2. **`/full-mock` lost its `/me` entry point** — the section is absent from the prototype AND both
   briefs. Intended? `[FU-ME-FULLMOCK-ENTRY-POINT]`
3. **The journey line** — accept honest raw-marks movement, or rule that "+N marks a paper" is
   allowed? ⚠ It is a **percentage delta × an 80-mark paper the student has not sat**, i.e. a
   performance projection, which `CLAUDE.md` §5 forbids. **The lane declined to build it and said so.**
4. **The device-local attempt-history seam has no rendered statement anywhere.**
   `[FU-ME-HISTORY-DEVICE-LOCAL]`
5. **Railway Wait-for-CI: ON or OFF?** The CLOSEOUT brief said back ON; `HANDOFF-CATCHUP` reported
   still OFF; `SUPPLY-2` **could not verify** (no CLI, no token, dashboard-only, absent from
   `railway.json`) and its one discriminating test **failed to discriminate**. **Dashboard question,
   owner's alone.** Nothing shipped depends on the answer; only urgency framing does.

### 4 — THE DEPENDABOT BACKLOG IS PARTLY A TRIAGE HABIT, NOT A CODE FAULT

★★★ **`#589` (dompurify) passed ALL FIVE checks on 2026-08-03 and was CLOSED UNMERGED.**
**43 fail / 10 succeed in 60 runs — Dependabot works for DIRECT deps and fails only on transitive.**
`SUPPLY-2` fixed the transitive half (57/121 advisories, 4/4 criticals). **The other half is merge
behaviour.** `[FU-SUPPLY2-DEPENDABOT-PRS-CLOSED-UNMERGED]`

⚠ **Three bot PRs are open right now: `#657` (npm-minor-and-patch group, 58 updates), `#658` (jsdom
29→30), `#659` (@testing-library/jest-dom 6→7).** `#656` (codeql-action 3→4) merged cleanly — a
DIRECT bump, consistent with the finding. **Triage them; do not let them age into the same backlog.**
Remaining sweep: `[FU-SUPPLY2-FULL-SWEEP]` (64 of 121 advisories still open).

### 5 — CANDIDATE LANES, IN THE ORDER THEY ARE WORTH DOING

1. **`[FU-ERASE-SEQUENTIAL-WALK-ABORT-RISK]` — OPEN/CONFIRMED, and it needs its own lane and a
   throwaway account.** The erasure path does a sequential walk with one-at-a-time
   `delete`/`ref.delete`/`file.delete`. `EXPORT-PERF` confirmed it and was instructed to report, not
   fix. **This is the export bug's twin on a path that DESTROYS data**, which is why it is first.
2. **`ProgressWindowArc` delete-or-keep**, once ruled (item 3.1). Small, and it clears a
   `MentorSolveDrawer`-shaped trap.
3. **`expectedMarks`** — decide whether it gets a consumer or gets deleted. It has now survived two
   waves being described as "about to be wired". `[FU-EXPECTEDMARKS-STILL-DORMANT]`
4. **`[FU-STEP-SOLUTIONS-TABLE-NEVER-CREATED]`** — ★ **the remedy is ONE COMMAND, not schema work.**
   `step_solutions` IS declared (`lib/db/src/schema/stepSolutions.ts`, Drizzle `pgTable`) with **zero
   importers**, and `drizzle-kit push` is manual and in no boot path.
5. **`[FU-GATEWAY-UNGUARDED-TYPESCRIPT-REQUIRE]`** — five `require('typescript')` sites, only
   `warmQuestionPool.cjs` guards it.
6. **`[FU-CONTAINER-GATE-NOT-REQUIRED-CHECK]`** — the container gate is not a required check, so it
   can go red without blocking. ⚠ Making it required has a known trap: **a required check that never
   runs strands a PR on "expected — waiting for status"**, which is why relevance is classified
   INSIDE the job and the classifier fails OPEN. Do not "simplify" it into a `paths:` filter.

### 6 — ⚠ STANDING METHOD NOTES THIS WAVE EARNED

★★ **A FILE WITH THE RIGHT NAME IS NOT THE RIGHT FILE.** *"An attached document is not a file"* tells
you to write attachments to disk. It does **not** tell you to check that the file **already sitting
there under that name** is the same version. `LazyTopper_MeProgress_v7_FINAL.html` — named LOCKED and
FINAL — **was v7**; v7.1 existed only as a chat attachment. **The artefact created specifically to
prevent the DPDP deletion would have caused it.** `[FU-LOCKED-ARTEFACT-VERSION-UNVERIFIED]`

★★ **A CONTRAST FIGURE IS MEASURED OFF THE RENDERED DOM WITH ALPHA COMPOSITING, OR IT IS NOT A
FIGURE.** Four were wrong in this arc, **all four computed rather than measured, and the probe was
right every time.** Do not publish a computed ratio.
`[FU-CONTRAST-FIGURES-MUST-BE-MEASURED]`

★★ **A LANE MUST CHECKPOINT DURING THE BUILD, NOT AT THE END OF IT.** The standing rule says write
the report to disk *after gates pass, before composing the return*. **A mid-run crash lands EARLIER
than that.** `ME-2`'s run 1 died at ~180k tokens with **no report on disk**; `CONTAINER-GATE` stalled
with **one unpushed commit as the only copy of its work and every piece of its evidence lost.**
➜ **write a partial report at the FIRST SUBSTANTIVE FINDING, not the first green gate.**
`[FU-SUBAGENT-DIES-BEFORE-GATES-LOSES-EVERYTHING]`

★ **Resume, do not re-dispatch.** Both stalled lanes were recovered by `SendMessage` on the same
agentId, preserving context. A fresh lane would have re-derived what was already committed.

★ **Two stall diagnoses this wave were WRONG, and both were the controller's.** `CONTAINER-GATE`'s
stall was **the harness's own Bash safety classifier returning "temporarily unavailable"** — no
long-running local command was ever started, and **Docker is not even installed on this box.**
**The outcome was right and the reason was wrong**, which is the failure mode this project has a
standing rule about.

★ **Line references are not carried.** All shifted by `#646` and again by `#655`. Cite by quote or
symbol, never by line number.


---

## NEXT — 2026-08-09 (post-Wave CLOSEOUT). Read this block first.

**Trunk `eeafb99b0c437998067478f603af66d32e431b58`** — re-derive with
`git ls-remote origin base/approved-thru-437`.

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## ✅ **`#647` AND `#649` ARE ON TRUNK.** The previous block said they were not. It was true when
> ## authored at `376e30b0` and false by the time it merged.
> ## 🛑 **BUT `#647` IS DEAD CODE UNTIL `ME-2` SHIPS ITS PRODUCER** — nothing emits `?concept=`.

```bash
$ git merge-base --is-ancestor 024db49 origin/base/approved-thru-437   # -> ANCESTOR  (#647)
$ git merge-base --is-ancestor 6ea6e59 origin/base/approved-thru-437   # -> ANCESTOR  (#649)
$ git grep -n 'concept=' origin/base/approved-thru-437 -- lazytopper/src/lib/desktop/navigation.ts
#  -> ZERO hits.  A shipped consumer with no producer.
```

### 1 — THE NEXT LANE IS `ME-2`, AND IT CARRIES THREE HARD CONSTRAINTS

`ME-2` (the v7 `/me` page) was deliberately not started in Wave ME-B and passes whole to **Wave ME-C**.
It is now load-bearing for **three** separate things, not one:

1. **It is `#647`'s producer.** `lazytopper/src/lib/desktop/navigation.ts` moves into `ME-2`'s
   allowlist. **The producer is `ME-2`'s FIRST obligation, not a trailing detail** (owner-ratified,
   `R6`). It must emit **exactly**
   `/topic-hub/<grade>/<subject>/<topicSlug>?concept=<EXACT boardEssentials name, URI-encoded>` —
   **the verbatim label; NOT a slug, NOT a `conceptKey`, NOT lower-cased.** `BoardConcept` has **no
   key field**; the row's identity **is** its name. Three consecutive resolvers were specified and all
   three were wrong.
2. **It is what ends `expectedMarks`'s dormancy.** Zero consumers outside `src/prediction/` today.
3. 🛑 **IT MUST PRESERVE `<AccountDataControls />`.** `#646` added it to `MeProgressPage.tsx`
   (`:41` import, `:980` render). **`ME-2` rebuilds that file wholesale.** Deleting that section
   silently removes a student's DPDP download and delete controls — **a privacy regression shipped by
   a redesign.** ⇒ **verify against trunk `eeafb99b` or later, never against a brief written before
   it.**

### 2 — THE DPDP ARC HAS EXACTLY ONE LANE LEFT: `SUPPLY-2`, NOW UNBLOCKED

It was blocked on `TSX-1` merging — an exact-path `pnpm-lock.yaml` collision, and `lane_overlap.mjs`
compares exact membership. **`#644` has merged, so the block is gone.**

- **Scope is owner-ruled `R1`: (c) targeted now, full sweep as a separate later PR.**
- **Target is owner-ruled `R2`: vitest `3.2.6`.** Still pinned exact `"3.2.4"` on trunk — verified.
- ⚠ **The allowlist recorded in the DPDP-B close-out names the WRONG FILE.** It says *"root
  `package.json` (esbuild override)"*. **Root `package.json` has no `pnpm.overrides` key at all** —
  the override lives in **`pnpm-workspace.yaml`**, where `overrides:` pins `esbuild: "0.27.3"`,
  **below** the patched `0.28.1`. Granting the wrong file reproduces the unsatisfiable-allowlist
  failure DPDP-B already made once with `EXPORT-1`. **Grant `pnpm-workspace.yaml`.**
- ⚠ **A manifest change without a matching `pnpm-lock.yaml` update fails the Vercel build too. Both
  move together, ALWAYS.**

### 3 — OWNER ITEMS, NONE OF THEM DELEGABLE

- 🛑 **`[FU-DPDP-GUARDIAN-CONSENT]` is LAUNCH-BLOCKING and is a LEGAL question, not an engineering
  one.** DPDP treats under-18 data as a child's data requiring verifiable parental consent, and
  **every LazyTopper student is in that class** — so it may reach **SIGNUP**, not just deletion.
  Neither controller nor lane rules on it.
- ⚠ **Railway "Wait for CI" is OFF.** Disabled to get past the SUPPLY-2 blocker. **A merge right now
  deploys with no check having passed.** Restore it the moment `SUPPLY-2` lands.
- 🛑 **`#638`'s rollback cause is still UNKNOWN.** Two lanes independently cleared the gateway — a
  gateway boot crash **cannot** fail the Railway healthcheck, because `/shared-api/healthz` is served
  by api-server's Express router and the gateway is a restarting child. **The first error line from
  `#638`'s failed deployment is the only remaining input and only the owner has it.**
- ⚠ **`tsx` merged into `devDependencies`, against the owner's own ruling** that it belongs in
  `dependencies`. One-line move, owner's call. `[FU-TSX-DECLARED-IN-DEVDEPENDENCIES]`
- ⚠ **LIVE-VERIFY OWED on the DPDP surface.** `/me` download-my-data and delete-my-account are
  **shipped and never exercised in production.** Per the standing rule, live-verify means **both
  surfaces, and at least one session carrying state from before the change** — mobile is where most
  students are and it is the surface verified least.
- 💰 **`[FU-STEP-SOLUTIONS-TABLE-NEVER-CREATED]` is a COST line, not a bug** — the cache fails soft,
  so every step solution has always been regenerated from Gemini. **The fix is one command, not a
  schema project:** the table is already declared at `lib/db/src/schema/stepSolutions.ts` and
  `lib/db/package.json` has a `push` script; nothing applies it at boot, unlike
  `generated_questions`.

### 4 — THE PROCESS FIX THIS WAVE OWES THE NEXT ONE

**A handoff PR's `[CURRENT]` is a claim about trunk that ages between authoring and merge.** `#650`
was accurate when written and wrong when merged, because two product PRs landed in between. ➜ **any
handoff PR not merged the same hour it is authored must re-derive trunk and re-check its own headline
immediately before merge**, exactly as a product lane rebases. `[FU-HANDOFF-DOCS-PR-STALE-AT-MERGE]`

**And its sibling:** *a ruling recorded only in an untracked state file is a ruling that does not
exist.* The `tsx`-in-`dependencies` change request is the instance.


## NEXT — 2026-08-09 (post-Wave ME-B). Read this block first.

**Trunk `376e30b0931eea69353c582011ed71f38da788f5`** — re-derive with
`git ls-remote origin base/approved-thru-437`; **it moved four times inside Wave ME-B alone.**

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## 🛑 **NOTHING WAVE ME-B BUILT IS ON TRUNK.** Both lanes are **GREEN DRAFT PRs**, and
> ## **`gh pr ready` is the OWNER's step, never an agent's.**

```
#647  TOPICHUB-1  DRAFT · head 9144c216 · Quality Gate 31308051980 PASS
                  # suites 29 / # pass 196 / # skipped 0
                  Test Files 138 passed (138) / Tests 1719 passed (1719)
#649  RETRY-1     DRAFT · head 25862843 · base 376e30b0 · Quality Gate 31308051342 PASS
                  # tests 196  # suites 29  # pass 196  # fail 0  # skipped 0  # todo 0
                  Test Files 138 passed (138) / Tests 1723 passed (1723)
                  own suite named as run:  mistakeRetry.test.ts (22 tests)
```

⚠ **`#647`'s head is `9144c216`, NOT the `81406ea5` an earlier record pinned** — the `R7` badge-copy
fix (`94f760c8`) and two trunk merges landed after. **Read CI at the head SHA, never at the PR.**
⚠ **The vitest counts moved 1719 → 1723 between two runs on the same day** (and 1662 earlier in the
same wave). **Read them from the run; never carry one as a fixed number.**
⚠ **`#649`'s one `skipped` STEP is the docs fast-path acceptance, correctly bypassed** because the
classifier routed the PR to FULL BAR — **a skipped step is not a skipped test.**

⇒ **Do not open Wave ME-C believing either lane is history. Both are open work awaiting the owner.**

### THE NEXT TASK — **WAVE ME-C, under a FRESH CONTROLLER, running lane `ME-2`**

**`ME-2` is the v7 `/me` page — the largest single lane in the arc, plus the UI half of the retry
affordance.** It was deliberately NOT started in ME-B: the controller was below the addendum §3 35%
floor with two merges still owner-gated, and **a fresh controller with a written handoff beats half a
lane and an unwritten one.**

> ### ⭐ **`ME-2`'s brief is ALREADY WRITTEN: `handoff/BRIEF_ME-2.md`.**
> ⚠⚠ **IT IS UNTRACKED — it exists in the shared checkout on the owner's machine and is NOT in the
> repository.** No `BRIEF_*.md` has ever been tracked here (`git ls-files handoff/` lists none), so
> this is convention, not an accident — **but it means the brief does not travel with a fresh clone
> or a worktree.** Find it at `C:\Projects\Lazytopper-Production\handoff\BRIEF_ME-2.md`.
>
> ⛔ **RE-VERIFY IT AGAINST CURRENT TRUNK BEFORE DISPATCHING IT.** It was authored during ME-B,
> against a trunk that has since moved. **A carry-forward instruction is itself a claim about the
> repo and goes stale** — that is a standing lesson from Wave 5E, and this brief is exactly the
> shape that went stale then.

**`ME-2`'s allowlist, as ratified this wave:** `lazytopper/src/pages/MeProgressPage.tsx` + its tests,
**and `lazytopper/src/lib/desktop/navigation.ts`** (see §1 below).

### ⭐ THE `RETRY-1` CONTRACT `ME-2` CONSUMES — copy it exactly, do not re-derive it

```
planMistakeRetry(entry)  ->  plan
ALWAYS label via retryCopyFor(plan). NEVER retype the strings.

  "exact"    ->  "Re-do that one"        re-serve plan.bankQuestionId
  "similar"  ->  "Try one like it"       plan.concept ?? plan.topic,
                                         plus NUMERIC plan.marks
  "none"     ->  null                    render nothing at all
```

🛑 **`plan.marks` is the NUMERIC `q.marks`, never the coarse `"1"`/`"23"`/`"5"`/`"4"` buckets** — the
buckets FUSE 2-and-3-mark questions and cannot isolate a single mark value (`CLAUDE.md` §7).
⚠ **`"none"` renders NOTHING** — `R10`: *"a retry affordance on an entry that can't identify its
question is decoration, and the student can already reach that topic from every other row. Silence is
the honest option."*
⭐ **Importing `mistakeRetry.ts` is what flips `[FU-RETRY-NO-BUILD-CHUNK-YET]` from *test-only* to
*ships*.** `#649`'s CI build ran (1124 modules, 9.69s) and emitted **no `mistakeRetry` chunk** —
**verified, not asserted.**

### 1 — ⚠⚠ `ME-2`'S FIRST OBLIGATION IS THE PRODUCER, NOT THE PAGE

**`#647` ships a reader that nothing calls.** No code emits `?concept=` into `/topic-hub`:
`buildDesktopTopicHubPath`'s `DesktopRouteContext` is `{source, returnTo}` only, and HPQ does not
link to `/topic-hub` at all. ⇒ **IF `ME-2` DOES NOT SHIP, `#647` IS DEAD CODE ON TRUNK.**
*(Owner-ratified, `R6`, recorded verbatim at his instruction.)*

⚠ **`ME-2` must emit EXACTLY:**
`/topic-hub/<grade>/<subject>/<topicSlug>?concept=<EXACT boardEssentials name, URI-encoded>`
— **the verbatim label. NOT a slug, NOT a `conceptKey`, NOT lower-cased.** `BoardConcept` has no key
field; the row's identity **is** its name. Three separate resolvers were tried and all three were
wrong; **do not introduce a fourth.**

### 2 — 🛑 THE REGRESSION `ME-2` WILL SHIP IF NOBODY READS THIS

**`#646` (`SETTINGS-1`, `3d3a32a9`) ADDED `<AccountDataControls />` TO `MeProgressPage.tsx` as its
last section.** `ME-2` rebuilds that file wholesale. **Deleting that section silently removes a
student's DPDP data-download and account-delete controls** — a privacy regression shipped by a
redesign, on the one arc where that is least acceptable. **Diff against trunk `376e30b0` or later,
never against a brief written before it.**

### 3 — THE OWNER'S RULINGS ARE BINDING ON `ME-2` AND SUPERSEDE BOTH THE PROTOTYPE AND THE ARC DOC

- **`R1` bar buckets** — ⛔ none of the three options offered. **Mirror `ResultsScorecard`'s own
  grouping:** keep **four** segments and fix the **naming** —
  `secured` · `careless slips` (Silly + Presentation) · `knowledge gaps` (Conceptual + Calculation) ·
  `unclassified`. **The legend names all four MI types under their two headings**, so nothing is
  invisible and nothing is dumped into `unclassified`.
- **`R2` bar numerals** — the owner **retracted his own contrast figures**; the scout's measurements
  were right. The fix is **the WCAG large-text threshold** (AA large = **3:1**, large = 14pt bold =
  **18.66px**; the numerals are **already `font-weight:700`**) ⇒ **navy passes at ≥18.66px bold. NO
  token change, NO global colour shift** — `MISTAKE_TONE` is used verbatim across the scorecard, the
  MI card and history, so darkening it would repaint the product's whole mistake vocabulary.
  ⚠ **Raise the segment render threshold from 7% to ~12%** — at 360px a 7% segment is ~23px and a
  two-digit 18.66px bold numeral will not fit. **The legend already prints every number, so nothing
  is lost.**
- **`R3` reconciliation** — **the hero is truth.** Each deeper view carries an **explicit remainder
  row** so all three sum to the hero (*"6 marks not yet traced to a concept"*). ⛔ The hero
  under-reporting real lost marks is the one thing the page cannot do.
- **`R5`** the thin-state self-contradiction and the mis-tagged first-run example are both to be
  fixed. **`R9`** HPQ stays *"Try one like it"* — folding HPQ into the canonical bank is an **owner
  content decision with syllabus implications, not a lane.** **`R10`** an entry with no `questionId`
  **offers no affordance at all** — silence is the honest option, and `RETRY-1` already returns null
  for it.

### 4 — THE PROTOTYPE IS LOCKED **AND NOT DEFECT-FREE**: 11 defects `ME-2` must NOT reproduce

Full table with measurements in `handoff/WAVE_STATE_ME_B_ARCHIVE.md`. The ones that will cost a cycle
if missed:
- **F1 the prototype file is MOJIBAKE-CORRUPTED** — 151×`â`, 16×`Â`, **zero em-dashes survive.**
  Copying its strings literally ships mojibake **and trips `check:mojibake`, which is ENFORCED
  everywhere outside `handoff/`.** Use the scout's supplied intended strings.
- **F2** the thin state contradicts itself — *"34 marks on the table"* directly above *"Two checked
  answers isn't enough to name anything yet."* **An honesty violation on the honesty page.**
- **F6** `.go--soft` has no `:hover`, so `.go:hover` (0,2,0) beats it (0,1,0) → **navy-on-navy at
  1.21:1** on *"Learn {chapter}"*, *"Re-do that one"*, *"Try a quick practice set"*.
- **F11** the picker options and the first-run CTAs are **INERT** (`wire()` is skipped in first run)
  ⇒ **those flows were never clickable in the prototype and `ME-2` must define them.**
- ⚠ **F3 (three views that do not reconcile) and F4/F5 (`Calculation` and `Presentation` have no bar
  segment) were ESCALATED and are ANSWERED by `R3` and `R1`.** Do not re-open them.
- **Not a defect:** `.mask` is `position:fixed` and escapes the review harness's simulated frame. At
  true 390×900 / 360×900 device viewports it measures 354/324px and fits.

**Every structural check the prototype passed is load-bearing and `ME-2` must reproduce it** —
subject purity in both directions across 3 tabs × collapsed+expanded × 3 widths, single-open
accordion, **rail ≤1023 / grid ≥1024 (desktop does NOT inherit a rail)**, no horizontal overflow at
360, and **ZERO `%` in rendered text.** **Pin them with tests.**

### 5 — STILL OPEN ON THE OTHER ARC, and nobody has written it up

⚠ **DPDP-B merged `#644`, `#645` and `#646` and stood down WITHOUT handing over a close-out**, so
those three lanes exist on trunk as PR titles and nowhere as a lane record.
`[FU-DPDP-B-NO-CLOSEOUT-HANDED-OVER]`

🛑🛑 **`[FU-DPDP-GUARDIAN-CHANNEL-LEGAL]` REMAINS OPEN AND LAUNCH-BLOCKING.** India's DPDP Act treats
data of **anyone under 18** as a child's data and requires **verifiable parental consent to PROCESS
it. Every LazyTopper student is in that class.** **This needs legal advice before launch. It is not a
backlog item about a delete button and must not be softened into one.**

⭐ **`[FU-STEP-SOLUTIONS-TABLE-NEVER-CREATED]` is new and is probably costing money today** — the
deploy log shows `relation "step_solutions" does not exist` and **nothing in the repo ever creates
that table.** The cache fails soft, so **every step solution has always been regenerated from
Gemini.** Owner-supplied, not agent-verified.

### 6 — THE PRACTICE THAT CAUGHT EVERYTHING THIS WAVE — put it in every brief

> ⭐⭐ **Pass every unverified claim on FLAGGED `UNVERIFIED`, with an explicit instruction to VERIFY
> rather than INHERIT.** Three wrong concept resolvers were caught this way, **including one the
> controller itself had put in the brief.** A candidate handed over as fact would have shipped.

> ⚠ **A controller AMPLIFIES.** A restated finding is harder to reject than a raw one — so a
> subagent's unverified claim must reach the next reader **at the confidence it arrived with.**


## [SUPERSEDED by Wave ME-B] NEXT — 2026-08-09 (post-Wave DPDP-A). Read this block first.

**Trunk `6f7da56ea9495fcfdbe80c577bc13b16a987f456`** — re-derive with
`git ls-remote origin base/approved-thru-437`; it moved five times in two days.

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## 🛑🛑 **`#638` IS MERGED AND CANNOT DEPLOY. PRODUCTION IS SERVING THE `#639` BUILD.**
> ## **The `#638` deployment crashed on boot and Railway rolled it back:**
> ## `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'tsx' imported from /app/lazytopper/`

**`tsx` is declared only in `artifacts/api-server/package.json` (`"tsx": "catalog:"`) and is absent
from `lazytopper/package.json` and the root** — re-verified on trunk `6f7da56e`. pnpm workspaces
isolate per package; the Dockerfile does **not** prune ⇒ **undeclared, not stripped.**

★★ **DO NOT record ERASE-1's live-verify as "pending". It is MOOT.** A Console check against
production would be checking a build **that does not contain the code**. The abandoned-QR-upload
verification waits on the same fix.

### THE NEXT TASK — **WAVE DPDP-B, under a FRESH CONTROLLER**

**Lane order is fixed by the owner:**

1. 🛑 **The `tsx` deploy fix — FIRST, ahead of everything.** `[FU-ERASE-1-GATEWAY-TSX-UNDECLARED]`.
   ⚠ **Write it together with `[FU-DEPENDABOT-BLOCKS-RAILWAY-DEPLOY]` — they are ONE root cause**
   (the `catalog:` protocol), not two bugs. **A lane that treats them as unrelated will fix one and
   leave the other.**
   - ⚠ **A manifest change without a matching `pnpm-lock.yaml` update fails the Vercel build too.**
   - ★★ **The acceptance test is a SUCCESSFUL RAILWAY BOOT, not a green suite.** No gate in this
     repository can produce that evidence. **State which image the import resolved in.**
2. **`EXPORT-1`** — data export. It **reuses ERASE-1's map-walker**; a second walker is a drift
   hazard, not redundancy. ⚠ It collides with ERASE-1 on `lazytopper/server/index.cjs` by exact
   path, which is why it was sequenced rather than raced — that constraint is now discharged,
   ERASE-1 is on trunk.
3. **`SETTINGS-1`** — the student-facing surface. **Nothing ships to students on this arc until it
   lands.** ⭐ It **reads the response body, not the status code** — the body enumerates all 29
   locations with their outcome regardless of status. ⭐ **It must not render `notFound` as an error
   to a student**: a path never written to is legitimately empty. It also owns the browser
   `localStorage` half of erasure, which no server can reach.
   - ★ `SETTINGS-1`'s original blocker (`MI-CONCEPT-1` reaching trunk) is **DISCHARGED** — `#637`
     merged as `92cc9fc4`. Its remaining blocker is the deploy fix.
   - ★ **Student-facing Gemini disclosure wording is `SETTINGS-1`'s and the OWNER rules on copy.**

### 🛑🛑 ESCALATION — A LAUNCH-BLOCKING LEGAL QUESTION, NOT A LANE

**`[FU-DPDP-GUARDIAN-CHANNEL-LEGAL]`.** India's DPDP Act treats data of **anyone under 18** as a
child's data and requires **verifiable parental consent to PROCESS it. Every LazyTopper student is
in that class.** ⇒ **This potentially reaches SIGNUP ITSELF, not just deletion.** **Neither the
owner nor any agent here is a lawyer. This needs legal advice before launch.** It is not a backlog
item about a delete button and must not be softened into one.

### ⭐ THE STANDING DOCTRINE THIS WAVE ADDED — put it in every brief

> **A test proves the code works. A build chunk proves it ships. ★ ONLY A BOOT PROVES IT RUNS.**
> Named beneath `MOUNT ≠ LIVE`: **resolves-in-dev ≠ resolves-in-the-deployed-image.**
> ➜ **Any lane adding a runtime import to a server must state WHICH IMAGE it executed in.**

★★ **The generalisation is sharper than the bug.** ERASE-1's map-import proof was **demanded, made
lane-blocking, delivered, and honestly reported** — `EXECUTED PASS` was true in a dev worktree and
false in the production image. **Making a proof mandatory was not enough; the brief never said
WHERE it had to run, and a lane-blocking proof run in the wrong environment reads exactly like a met
requirement.**

Two more, both now in `cofounder-skill/SKILL.md`:
- **THE ALERT LIST IS NOT THE SET.** CodeQL flagged 4 of the 6 `setItem` calls in
  `referralService.ts`. **Generalises to every scanner this project uses** — and it recurred the
  same day: a `Math.random()` user-facing referral code sits on trunk unflagged.
- **A MUTATION'S RED MUST QUOTE THE INJECTED VALUE.** Five false reds came from an `ENOENT` that
  read exactly like a failing test. Add a pre-mutation green and a did-it-actually-run assertion.

### ⚠ OPEN PRs AND THE HANDOFF LOCK

- **`#635`** (`docs(ops): commit the agent standing rules`) is **OPEN and BLOCKED** — failing its
  repo-boundary check. ⇒ **`ops/AGENT_STANDING_RULES.md` DOES NOT EXIST ON TRUNK. Do not create it
  from another lane.** `cofounder-skill/SKILL.md` is the only home that exists today.
- ✅ **`#642`** (the Wave ME-A handoff) **MERGED** at `2026-08-09T01:58:22Z` as `516e50ff`, which is
  now the trunk tip. **It is docs-only.** ⇒ **No handoff PR is open as of this writing** — but that
  is a fact with a shelf life. **Re-run the command.**
- ★★ **EXACTLY ONE HANDOFF PR MAY BE OPEN AT ANY MOMENT — not one ever.** Two *in sequence* is
  correct; two *at once* is the failure. ⚠ **Force-merging two handoffs through the GitHub UI has
  silently preserved stale content over corrections with no gate catching it.** Run
  `gh pr list --state open` **as a command**, not as a habit.
- ★★ **AND CUT A DOCS BRANCH FROM THE OPEN HANDOFF PR'S TIP, NEVER FROM TRUNK BENEATH IT.** This
  handoff was written while `#642` was open; a branch cut from trunk would have produced a PR whose
  diff **reverted all twelve of `#642`'s files**, and merging it would have silently undone the ME-A
  handoff. **No gate in this repository detects that.** See `DECISION_LOG.md`.

### ⭐ WHAT DPDP-B INHERITS — do not re-derive these

- **Both server surfaces are LIVE, in one process tree.** `railway.json` + Dockerfile start
  `artifacts/api-server/dist/index.mjs`, which **spawns** `lazytopper/server/index.cjs`;
  `vercel.json` rewrites `/api/*` → gateway and `/shared-api/*` → api-server, same Railway host.
  **`artifacts/` is the deploy entrypoint, NOT a De-Replit archive.**
- **`resolveVerifiedUid` in `verifiedCaller.cjs` is ALREADY FAIL-CLOSED** (owner-verified). Every
  path returns `""` and **it never consults a header.** ⇒ **No new gate to build** — consume it and
  refuse empty. **The fail-open is in the CALLERS.** ★ SCOUT-1's "advisory / spoofable header"
  phrasing is **wrong; do not propagate it.**
- ⚠ **The spoofable-header hazard is nonetheless REAL AND CURRENT** (owner-verified):
  `verifiedCaller.cjs` and `rateLimiter.cjs` both read `X-Lazytopper-Uid`.
  **The Wave 5D header strip does NOT cover this** — it strips `x-user-id` at the api-server proxy:
  **different header, different surface.**
- **Rate limiting: the repo-wide belief "caps are per-UID, never per-IP" is WRONG.** An IP tier
  exists (`ip:<xff>`, 3/day, signed-out) on the **gateway only**; **api-server has no limiter at
  all.**
- **`users` STAYS LISTED in `studentDataMap.ts`** even though the write is gone, until production is
  verified empty. **De-listing is the one move that could make a future erasure LIE about what it
  covered.**
- **The map is server-consumable and this is EXECUTED, not inferred** — 29 locations read inside the
  server process via `require.extensions['.ts']`. ⚠ **In a dev worktree. See §0.**

### ⚠ ONE CORRECTION THAT IS OWED AND IS IN NO LANE'S ALLOWLIST

**`CLAUDE.md` §6 says the root guard matrix is "SIX suites / 190 checks". It reports 196 / 29** — in
the same paragraph that says never to hardcode the count. Still present on trunk at line 132; `#642`
edited `CLAUDE.md` without fixing it. `[FU-CLAUDEMD-MATRIX-COUNT-STALE-AGAIN]`.

---

## [SUPERSEDED by Wave DPDP-A] NEXT — 2026-08-09 (post-Wave ME-A). Read this block first.

**`2026-08-08T23:31:55Z UTC / 2026-08-09 05:01 IST`** · **Trunk `e8f8986373cc9434858697df0186ca2acabb65a4`**
(re-derive with `git ls-remote origin base/approved-thru-437` — it moved five times during this wave,
**and twice more while this handoff was being written; see immediately below**).

### ⚠ TRUNK MOVED WHILE THIS HANDOFF WAS BEING WRITTEN — read this before trusting the SHA above

**`2026-08-08T23:42Z UTC / 2026-08-09 05:12 IST`.** This handoff was authored against trunk
**`e8f89863`** and covers the nine commits up to it. **Two more merged mid-lane**, both belonging to
the **DPDP arc, which is a DIFFERENT and STILL-OPEN wave**:

```
c9445a1e  CLEARTEXT-1  prove only the uid reaches the nine localStorage sinks  #640  (merged 23:30:57Z)
6ef083b5  USERS-1      a login no longer writes a child's identity to a dead
                       collection                                             #639  (merged 23:42:14Z)
```

**Trunk is therefore `6ef083b5486a292880a0ba5cd1a1d8da1cfc7f7e`, not `e8f89863`. Re-derive it — do
not read the SHA above as current.**

⛔ **`#639` and `#640` ARE DELIBERATELY NOT WRITTEN UP HERE, and that is not an omission.** They are
**another controller's lanes in an open wave** (`#638` ERASE-1 is still an open draft). **Their
close-out belongs to the DPDP wave's own handoff, with their own reasoning attached.** Recording
what they did without the reasoning behind them would produce exactly the reconstruction hazard this
handoff refuses for `#629`/`#630`: **a plausible account is indistinguishable from a record, and the
next lane cannot tell them apart.** What landed, by content only, so the gap is visible rather than
silent:
- **`#640`** — 5 NEW `*.uidOnly.test.ts` files, +1,323 lines, **test-only**.
- **`#639`** — 6 files, +468/−70, touching `AuthContext.tsx`, `learnerAccountService.ts` and
  `studentDataMap.ts`.

⭐ **THE ONE THING THE DPDP CLOSE-OUT MUST CHECK, because ME-A created the condition:** `#640` asserts
**only the uid reaches the localStorage sinks**, and `#637` (this wave) **changed what
`mistakeIntelligence` writes** — it now adds `concept` and `questionId` to the entry. `#640` merged
**after** `#637`, so **`#640` must be re-checked AGAINST `#637`, not merely re-run.** The new fields
are not PII and no conflict is expected — ⚠ **but expectation is not evidence, and `lane_overlap.mjs`
cannot see a semantic overlap; only exact-path disjointness was ever proven.**


### THE NEXT TASK — **WAVE ME-B, under a FRESH CONTROLLER**

**Wave ME-A is CLOSED.** Its four lanes (`#634` MARKS-1, `#641` OPS-LIFT-1, `#637` MI-CONCEPT-1,
`#636` TRENDS-MARKS-1) are all on trunk, and this handoff records them plus the four commits that
were already unrecorded when the wave opened.

**ME-B's candidate lanes, both unblocked by `#637` landing on trunk:**
- **`ARRIVAL-1`** — needed `MI-CONCEPT-1` on trunk. ✅ **Unblocked** (`92cc9fc4`).
- **`RETRY-1`** — needed `questionId` on trunk. ✅ **Unblocked** — ⚠ **but see the scope warning
  below; its premise is wrong for three of four paths.**

⚠ **`ME-2` (the v7 `/me` page) is WAVE ME-C, not ME-B.** It needed all three ME-A engine lanes on
trunk; they are there now, but ME-B's two lanes come first.

### ⛔ THE ONE THING ME-B MUST NOT MISS — `RETRY-1`'s PREMISE IS ALREADY DISPROVED

➜ **`[FU-RETRY-SYNTHETIC-QUESTION-ID]`.** Worksheet, full-mock and chapter-test pass **synthetic
attempt ids** (`ws:` / `fm:` / `ct:`) as `ctx.questionId`. **`RETRY-1`'s premise is *"re-serve the
exact question by `questionId`"* — and for those three paths the stored id DOES NOT IDENTIFY A BANK
QUESTION.**
**The arc already rules the fallback:** if the exact question cannot be re-served, **the copy must
not say *"Re-do that one"*** — rename it to *"Try one like it"* and report.
➜ ⭐ **SCOPE `RETRY-1` AGAINST THIS, NOT AGAINST THE ARC'S ASSUMPTION.** Discovering it mid-build
costs a lane.

### ⚠ THE OTHER ARC IS STILL OPEN — sequence, do not collide

**The DPDP arc is LIVE with three open drafts: `#638` ERASE-1, `#639` USERS-1, `#640` CLEARTEXT-1.**
They are **exact-path disjoint** from every ME lane and `Lane Overlap` agrees — **but `#640` and
`#637` both concern `mistakeIntelligence`, and `lane_overlap.mjs` cannot see that.** `#640` asserts
*only the uid reaches the localStorage sinks*; `#637` **changed what that module writes** (adds
`concept` and `questionId`). The new fields are not PII, so no conflict is expected — ⚠ **but
expectation is not evidence.**
➜ ⭐ **`#640` NOW MERGES SECOND, SO IT MUST BE RE-CHECKED AGAINST `#637`, not merely re-run.**
Exact-path disjointness is the only thing that was ever proven here.

### 🛑 TWO OWNER DECISIONS ARE OWED BEFORE THE RELEVANT LANE CAN BE SCOPED

1. **`[FU-TRENDS-FUZZY-CHAPTER-CONFLATION]` — a LIVE production defect, and the ruling is the
   owner's because it is a CBSE content question.** `legacyFuzzyMatch("Circles","Areas Related to
   Circles")` returns `true`, conflating two distinct chapters; **each chapter's predictions are
   contaminated by the other's evidence.** **Any fix moves the HPQ pin** (`resolveCanonicalSlug`
   moves 52 of 140 live HPQ questions). ➜ **Does this materially mislead a student? That is not a
   lane's call.**
2. **Switch the exam signals to canonical matching, accepting the 37% HPQ ranking change?**
   **Default taken: NO** — the brief said the pin outranks the feature and the lane obeyed.
   Strategies are **built, wired and tested but not default**, so flipping later is **a config
   change, not a rebuild** — the correct shape.

### ⭐ THE STANDING DOCTRINE THIS WAVE ADDED — put it in every brief

- **`scope:guard` IS VACUOUS ON AN UPDATE-ONLY LANE.** It reads only staged / unstaged / untracked
  files and has **no base-ref mode**, so a refresh / merge-only / rebase-only lane authors nothing,
  gets `inspected=0`, and **exits green**. ⚠ **That green is indistinguishable from a real pass.**
  ➜ **Remedy, proven this wave:** reconstruct the authoring condition in a throwaway worktree at
  trunk. ➜ **Every such lane must state WHICH invocation it ran.**
- **A HASH WITHOUT ITS RECIPE IS NOT EVIDENCE** — the same class of defect as a bare line number.
  **Cite the artefact that gates, or record the exact recipe beside the hash.**
- **A MUTATION MUST BE PROVEN APPLIED (`mutated-sha != baseline-sha`) BEFORE ITS RED OR GREEN IS
  EVIDENCE.** MARKS-1's fourth mutation did not land, and only that assertion stopped a confident
  false finding reaching the owner.
- **DO NOT run `test:matrix:all` locally on this box.** It is CI-only here; two concurrent runs have
  OOM-killed the editor.
- ✅ **`CLAUDE.md` §6 is CORRECTED in this PR** — the Vite production build **does** run on a Windows
  dev box after dropping `@rollup/rollup-win32-x64-msvc@4.59.0` into
  `node_modules/.pnpm/rollup@4.59.0/node_modules/@rollup/`. **This matters because it re-enables the
  strongest `MOUNT != LIVE` proof available: a test proves the code works; a chunk proves it ships.**

### ⭐ WHAT ME-2 (Wave ME-C) INHERITS — do not re-derive these

Full bodies are in `handoff/CURRENT_STATE.md`'s `[CURRENT]` block. In one line each:
**never `?? 0` the marks fields** (absent must stay absent) · **9.05% of the bank can never yield a
concept**, so the concept slicer must degrade to an honest empty state and **never a topic-level
fallback** · **`expectedMarks` must be WIRED, not merely consumed** (it is tree-shaken out of every
`assets/*.js` today) · **the unclassified marks bucket must NOT be a dumping ground**, because
`[FU-GRADER-DEDUCTION-WITHOUT-TYPE]` would hide inside it · **`[FU-ME-MOBILESELFCHROME-NESTING]`
from `#631`** · **MARKS-1's live-verify debt transfers to ME-2 and needs a session carrying state
from BEFORE `#634`.**

### ⚠ ONE FILE IS AT RISK AND IT IS NOT THIS WAVE'S TO SAVE

`handoff/WAVE_STATE_WAVE_DPDP_A_LIVE.md` (46,040 bytes) is the **only copy** of the open DPDP arc's
controller state. **Correctly left untouched here** — archiving an open wave is wrong and the file
belongs to another controller — **but it is laptop-only and unrecoverable if the disk fails.**
**The DPDP controller archives it when that wave closes.**

---

## NEXT — 2026-08-07 (post-Wave 5F). Read this block first.

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## **Six PRs, four lanes, 1,400+ tests, six green CI runs — AND TYPED GRADING HAD NEVER ONCE WORKED IN PRODUCTION until the owner tried it on his phone. No gate found it.**
> ## **That is the argument for the ~50-student QA pass, in one sentence.**

**Every static gate this project owns was green while the product's free-tier grading path returned
a 400 on every single attempt.** Fourth consecutive wave in which the deployed-product check found
what the suite could not. ⇒ **Any change touching a live round-trip closes on the DEPLOYED state,
never the merged state.**

### ★★ WHAT CHANGED IN THIS LIST — the Quick Practice arc is CLOSED

**`WIRE-2` is DONE (`#621`), and with it the three dormancies it existed to end.** The previous two
handoffs opened with *"the Quick Practice results surface is BUILT AND UNREACHABLE"*. **That is no
longer true.** `#578`, `#611` and `#617` all have callers; the batch executes; and `#626` + `#627`
made the server actually grade what the client sends. **Do not carry that paragraph forward.**

⚠ **One line from it survives and must not be lost:** `#611` swallows the 402 with an unconditional
catch turning `PremiumRequiredError` into `skipped-error`. **It was latent while nothing called it.
`#621` shipped the caller — it is LIVE now.** See `[FU-BATCH-402-SWALLOWED-BY-HONEST-FAILURE]`.

### 🛑 THE PRE-LAUNCH BLOCKER THIS WAVE FOUND — fix it before the QA pass

**`[FU-UPLOAD-LIMIT-BLOCKS-PHONE-PHOTOS]`** — a normal phone photo (3 MB+) **exceeds the upload
limit**, on the **FREE-TIER** path. The owner had to photograph, convert to PDF, then upload.
**A photo-grading product that rejects phone photos is broken for its primary use case.**
Fix = raise images to ~10 MB **AND** client-side downscale (~2000 px long edge, ~85% quality).
⚠ **CHECK THE SERVER CAP IN THE SAME LANE**, or raising the client yields a **413** instead of a
friendly refusal — the identical shape to the `MAX_BATCH_UPLOADS` 400 this wave already paid for.

### 🛑 STANDING PROHIBITION — carry it loudly

**NO `drizzle-kit push` until `[FU-WARMGATE-DRIZZLE-SCHEMA-DRIFT]` is resolved.** A second migration
mechanism exists whose `generated_questions` omits `answer` / `solution_steps` / `final_answer` and
the unique index `saveToPool`'s `ON CONFLICT` requires. **It would create a table the live server
cannot write to — and it would look like success.**

### THE ORDER, WITH REASONS

1. **`ME-PROGRESS` — WAVE 5G's FIRST LANE.** It could not run in 5F because it edits `App.tsx`'s
   `/me` route while `WIRE-2` held section 9b's authorization, and **ruling 3A does NOT free it**,
   because the graded-sheet route lane will need the same file.
   ⚠ **TWO AMENDMENTS ARE OWED BY THE OWNER BEFORE IT DISPATCHES:**
   (a) its **section 5 gate-CTA paragraph is STALE** — `GATE-3` shipped the locked Premium
   treatment, so `/me`'s premium CTAs must **match what shipped**, not the July prototype;
   (b) it must **EXPECT `lane_overlap`'s GATED_FILES owner-review warning** on `App.tsx`.
2. **`SERVER-2`** — **scoped from `#620`'s OUTPUT, never from a document.** Marks ARE available at
   the grade-single call site, so the thinking budget CAN be banded — **one band per MARK VALUE,
   never the coarse `"23"` bucket that fuses 2- and 3-mark questions.**
   ⚠ **AND IT IS NOW GATED BY `[FU-GRADING-CONSISTENCY-UNMEASURED]`.** Temperature is already 0.05
   and `responseSchema` shipped in `#559` — **the easy determinism levers are spent**, and nobody has
   MEASURED the residual variance. **Measure before tuning**, or a rubric/thinking-budget change
   cannot be told apart from noise.
3. **`DPDP`** — launch blocker. Erasure + export, plus the 9 clear-text-storage CodeQL alerts.
4. **`SEO-1`** — per-route metadata.
5. **`[FU-SCORECARD-DESKTOP-SCROLL-CEILING]`** — live on trunk TODAY.
6. **The graded-sheet route lane** — carries `[FU-QP-GRADED-SHEET-NOT-A-ROUTE]` and the **still-granted
   section 9b `App.tsx` authorization** (ruling 3A kept it granted for exactly this).
   ⚠ It should absorb **`[FU-QP-GRADED-SHEET-NO-STEPWISE-MARKING]`** or explicitly decline it.
7. **`AUTH-1`** — email/Google link direction. A phone-first student who later signs in with Google
   gets a **SECOND account**, and **split accounts are unrecoverable by design.** ⚠ Note `#616` and
   `#623` merged and **phone-first students are named now — but pre-`#623` accounts are still
   nameless and nothing repairs them** (`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]`).
8. **`FORBID-7` + `BATCH-2` history.**

### ⚠ TWO ITEMS CARRIED UNRULED — the OWNER decides, not a lane

**1 · THE FENCE.** `[FU-TYPED1-FENCE-IS-NOT-ESCAPING]` / `[FU-AMEND621-FENCE-ESCAPE-IS-SERVER-SIDE]`
/ `[FU-AMEND621-BATCH-WIDENS-INJECTION-BLAST-RADIUS]`.
★ **PRODUCT-WIDE AND LIVE TODAY ON CHECK & IMPROVE** — this arc **extended** an injection surface
that had been open on two client paths since `57224f49`; it did not create one. **Its own lane,
covering ALL THREE call sites.** Settled facts: forgeable **YES**, no escape/filter/truncation
anywhere; the blast radius reaches **other questions in the same call**; **the subjective mark is
what an injection can inflate** (qNumber reconciliation, the per-question mark ceiling, the keyed
objective clamp and the status allowlists all survive); **the privilege boundary HOLDS — the damage
is self-inflicted grade inflation and a polluted OWN MI.** Fix = **2 sites in 1 server file**; the
wider free-text surface is **19 sites across 6 files, of which `/api/tutor` is 9**, and
`figures[].label` / `brief.*` reach the **SYSTEM** prompt uncapped.

**2 · `/admin/diagram-*` AUTHENTICATION.** The only `/admin/*` routes **not** wrapped in
`<RequireAuth>`, posting a free-text textarea to `/api/generate-diagram` — **the one plausible
UNAUTHENTICATED free-text path to Gemini**, with both cost and abuse exposure.
⚠ **NOT ESTABLISHED whether it is blocked server-side.** `entitlement.cjs` / `verifiedCaller.cjs`
were never opened for that route. **The owner will not rule from a name — this needs the finding
first, and a finding is a scout, not a build lane.**

### STILL OWED BY THE OWNER

- **`ME-PROGRESS`'s two amendments** (above) — it cannot dispatch without them.
- **`MASTER_TRACKER.md`.**
- **A ruling on the fence**, and **a scout dispatched on `/admin/diagram-*`.**

### STANDING DOCTRINE ADDED THIS WAVE — read before writing any brief

- **A CORRECTION IS NOT EVIDENCE — IT IS A NEWER CLAIM.** Verify both versions. **Twice in one wave
  a superseding correction was itself wrong.**
- **A MUTATION THAT GOES GREEN MAY BE A HOLE IN THE TEST**, not the absence of a trap.
- **AN EXISTING GREEN TEST CAN PIN THE DEFECT IT WAS MEANT TO PREVENT.**
- **A FIELD REACHING THE EMITTER IS NOT THE REQUEST REACHING THE EMITTER.**
- **A TITLE IS NOT AN ASSERTION** — quote every new test's FIXTURE and check it against its title.
- **A GREP HIT IS NOT LIVE CODE.**
- **A WATCH THAT POLLS FOR COMPLETION CANNOT SEE A JOB NEVER CREATED.**
- **A LOGGER'S SEVERITY IS ABOUT THE STATUS CODE, NOT ABOUT WHETHER ANYTHING WENT WRONG.**
- **NEVER COMMIT WHILE A MUTATION HARNESS IS RUNNING.**
- **NEVER STACK PRs**, and **a controller must re-read a lane's CI claim to its terminal state.**
- ⚠ **`[FU-CI-VERIFY-PRODUCTION-BUILD-NOT-WIRED]`** — `verify-production-build.mjs` is required by
  `CLAUDE.md` §6 and **has never run in CI**. Do not treat a green Quality Gate as covering it.

---

## [SUPERSEDED by Wave 5F] NEXT — 2026-08-06 (post-#623)

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED — UNCHANGED BY `#623` *****

> ## **The Quick Practice results surface is BUILT AND UNREACHABLE.**
> ## **`RESULTS-1` (`#617`) is merged and dormant by design.**
> ## **`WIRE-2` is the ONLY thing that makes it live.**

**THREE DORMANT CAPABILITIES STILL SIT IN THIS ARC, AND ONE LANE ENDS ALL THREE:**

| Built | When | Called by |
|---|---|---|
| **`#578`** the grader's per-question image support | 1 Aug | **nothing** — live-verify never run |
| **`#611`** `gradeQuickPracticeBatch`, 25 tests | 5 Aug | **nothing** — zero callers |
| **`#617`** the graded answer sheet | 6 Aug | **nothing** — one caller, its own test |

**`WIRE-2` is specced, on disk at `C:\Users\Chetan\OneDrive\Desktop\diff\wave 5e\`, and NOT
dispatched. Do not re-spec it.** ⚠ `#611` swallows the 402 — latent while uncalled, **live the
moment `WIRE-2` ships.**

### ★★ WHAT `#623` CHANGED IN THIS LIST — one line removed, one constraint sharpened

**`NAME-2` is DONE.** It was #2 in the previous order; it is gone from this one.
`[FU-AUTH-PHONE-DISPLAYNAME-NEVER-SET]` is **CLOSED for new accounts** — phone-first students now get
a name, owner-verified on a real handset including the second sign-in that proved the no-overwrite
guard fires against a live record.

⚠ **`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]` did NOT close, and is now the sharper constraint.** Nothing
repairs accounts created before `#623`. **It gates the ~50-student QA pass** — see the critical path.

### THE ORDER, WITH REASONS

1. **`WIRE-2`** — **still the first lane of Wave 5F, and still the only thing that ends three
   dormancies.** `#623` changes nothing about it.
2. **The SEO decision** — `[FU-SEO-ROOT-IS-A-REDIRECT]`, and whether a public content layer gets
   built at all. `#615` fixed the canonical; it could not fix the shape. **The domain has no
   homepage of its own** and reaching content costs two hops.
3. **Bank expansion Batch 12** — trigonometry + circles + carbon-and-its-compounds.
   ⚠ **DARK SINCE `#419` ON 13 JULY; 12 of 26 topics remain.** Nothing has expanded since — **the
   four bank commits after it are all corrective**, not additive. This is the longest-running stall
   on the board and it is easy to miss because the file keeps changing.

### ⚠ THE CRITICAL PATH IS UNCHANGED, AND NONE OF IT IS FEATURES

**DPDP · the ~50-student QA pass · GSTIN → Razorpay KYC → live keys.**

★ **The plan-shape decision (one-time "till boards" vs recurring) is STILL OPEN and still blocks TWO
things** — `PAY-1`'s spec, and the login door's `/ month` framing. `#616` deliberately kept the
founding-member line as **one self-contained replaceable sentence** in each offer variant so a
plan-shape change is a one-line edit and not a re-layout. **`#623` did not touch the offer copy.**

⚠ **`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]` remains a SEQUENCING CONSTRAINT on the QA pass**, and `#623`
did not relieve it. **Accounts created before `#623` stay nameless and nothing repairs them.** Run
the pass on pre-`#623` accounts and ~50 students start permanently nameless. **Either recruit the
cohort fresh after `#623`, or accept that a backfill lane must land first.**

### `AUTH-1` IS STILL NOT QUEUED, AND STILL RUNS ALONE

`[FU-AUTH-EMAIL-LINK-DIRECTION]` — only `linkWithPhoneNumber` exists, so **a phone-first student can
never absorb an email**, and one who later signs in with Google gets a **SECOND** account.
⚠ **SPLIT ACCOUNTS ARE UNRECOVERABLE BY DESIGN.** It needs **new context keys**, which is exactly
what `#623` avoided — see the KEY-vs-PARAMETER note in `CURRENT_STATE.md`. **It cannot ride along
with a small lane.**

### ⚠ `LAUNCH_REMAINING.md` AND `SURFACE_TRACKER.md` ARE BOTH STALE — DO NOT READ EITHER AS CURRENT

**`LAUNCH_REMAINING.md`:** last reconciled at `a8f36ab` on 2026-07-13, still discussing `#423`.
**`SURFACE_TRACKER.md`:** its `Trunk at last sync` line still reads `203fb370` (Wave 5C).
**Neither was advanced by this handoff, deliberately.** Reconciling either is a job of its own, and
half-updating one would make it *more* misleading by looking fresh. **Advancing a sync header over
content nobody has re-reviewed asserts a review that never happened.**

## (superseded) NEXT — 2026-08-06 (post-#615-#616). Read this block first.

### 0 — ***** THE ONE THING THAT MUST NOT BE MISSED — UNCHANGED BY EITHER LANE *****

> ## **The Quick Practice results surface is BUILT AND UNREACHABLE.**
> ## **`RESULTS-1` (`#617`) is merged and dormant by design.**
> ## **`WIRE-2` is the ONLY thing that makes it live.**

**THREE DORMANT CAPABILITIES STILL SIT IN THIS ARC, AND ONE LANE ENDS ALL THREE:**

| Built | When | Called by |
|---|---|---|
| **`#578`** the grader's per-question image support | 1 Aug | **nothing** — live-verify never run |
| **`#611`** `gradeQuickPracticeBatch`, 25 tests | 5 Aug | **nothing** — zero callers |
| **`#617`** the graded answer sheet | 6 Aug | **nothing** — one caller, its own test |

**`WIRE-2` is specced, on disk at `C:\Users\Chetan\OneDrive\Desktop\diff\wave 5e\`, and NOT
dispatched. Do not re-spec it.** ⚠ `#611` swallows the 402 — latent while uncalled, **live the
moment `WIRE-2` ships.**

### THE ORDER, WITH REASONS

1. **`WIRE-2`** — still the first lane of Wave 5F, and **still the only thing that ends three
   dormancies**. Nothing below changes that.
2. **`NAME-2`** — the phone segmented control. Small and scoped; full allowlist and the
   KEY-vs-SIGNATURE reasoning are in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
   ⚠ **Phone-first students land nameless until this ships**, and
   `[FU-AUTH-DISPLAYNAME-NO-BACKFILL]` means it repairs nobody already created.
3. **The SEO decision** — `[FU-SEO-ROOT-IS-A-REDIRECT]`, and whether a public content layer gets
   built at all. `#615` fixed the canonical; it could not fix the shape. **The domain has no
   homepage of its own** and reaching content costs two hops.
4. **Bank expansion Batch 12** — trigonometry + circles + carbon-and-its-compounds.
   ⚠ **DARK SINCE `#419` ON 13 JULY; 12 of 26 topics remain.** Nothing has expanded since — **the
   four bank commits after it are all corrective**, not additive. This is the longest-running stall
   on the board and it is easy to miss because the file keeps changing.

### ⚠ THE CRITICAL PATH IS UNCHANGED, AND NONE OF IT IS FEATURES

**DPDP · the ~50-student QA pass · GSTIN → Razorpay KYC → live keys.**

★ **The plan-shape decision (one-time "till boards" vs recurring) is STILL OPEN and now blocks TWO
things** — `PAY-1`'s spec, and the login door's `/ month` framing. `#616` deliberately kept the
founding-member line as **one self-contained replaceable sentence** in each offer variant so a
plan-shape change is a one-line edit and not a re-layout.

⚠ **`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]` is a sequencing constraint on the QA pass**, not a
nice-to-have: without it, ~50 students start permanently nameless.

### ⚠ `LAUNCH_REMAINING.md` IS STALE — DO NOT READ IT AS CURRENT

**Last reconciled at `a8f36ab` on 2026-07-13, and it is still discussing `#423`.** Trunk has moved
through five waves since. **It was deliberately NOT fixed in this handoff** — reconciling it is a job
of its own, not a line-item in a docs PR, and half-updating it would make it *more* misleading by
looking fresh. **Treat every date, SHA and open-item list in that file as unverified until it is
reconciled.**

## (superseded) NEXT -- 2026-08-06 (post-#611-#617, WAVE 5E).

### 0 - ***** THE ONE THING THAT MUST NOT BE MISSED *****

> ## **The Quick Practice results surface is BUILT AND UNREACHABLE.**
> ## **`RESULTS-1` (`#617`) is merged and dormant by design.**
> ## **`WIRE-2` is the ONLY thing that makes it live.**

**THREE DORMANT CAPABILITIES NOW SIT IN THIS ARC, AND ONE LANE ENDS ALL THREE:**

| Built | When | Called by |
|---|---|---|
| **`#578`** the grader's per-question image support | 1 Aug | **nothing** -- live-verify never run |
| **`#611`** `gradeQuickPracticeBatch`, 25 tests | 5 Aug | **nothing** -- zero callers |
| **`#617`** the graded answer sheet | 6 Aug | **nothing** -- one caller, its own test |

### 0a - WAVE 5F's FIRST LANE IS `WIRE-2`. IT IS SPECCED AND WAITING.

**`SUBAGENT_WIRE2_flip_quick_practice_to_batch.md` v1.1**, on the owner's disk at
`C:\Users\Chetan\OneDrive\Desktop\diff\wave 5e\`. **Do not re-spec it. Do not improvise one.**

It carries **TWO NARROW, EXPLICIT AUTHORIZATIONS**, both for globally-forbidden or gated files, each
granted for exactly one change and nothing else:
- **section 9a - `ResultsScorecard.tsx`: ONE COPY LINE ONLY.** "Ready to grade" -> **"Diagnosed from
  your working"**. Owner-acknowledged as his own error: it is pre-grade copy lifted onto a post-grade
  sheet, where the prototype's own results frame says "Diagnosed from your working". It pairs with
  "Marked instantly - free".
- **section 9b - `App.tsx`: ROUTE REGISTRATION ONLY.** The graded sheet is a **ROUTE, not a modal** --
  owner-ruled. At 1024px the sheet is **~1,877px of content inside a 540px card** (measured by
  RESULTS-1, not hypothesised), **and a graded paper is something a student comes back to**: a modal
  cannot be linked, bookmarked or reached from history.
  ** `App.tsx` is CLAUDE.md section 4 forbidden AND held under owner review by `lane_overlap`'s
  `GATED_FILES`. `WIRE-2` will trip that gate DELIBERATELY -- the warning is INTENDED, not a defect.**
  `[FU-APPTSX-OWNER-REVIEW-GATE-SURVIVES-LIFT]`

**What WIRE-2 must not get wrong, in one place:**
1. **MI MUST BE FED BY THE BATCHED PATH.** Mistakes reach MI today via `handleCheck` ->
   `recordMistake`, and **that path is GONE after this lane.** If the batched path does not also
   record mistakes, **Mistake Intelligence stops being fed by Quick Practice entirely -- the moat
   going dark, silently, on the highest-traffic surface.** Test AND mutation.
2. **THE 402 MUST REACH THE STUDENT.** The batched call becomes the **only** paid call in Quick
   Practice, and `quickPracticeSessionService` currently **swallows it** -- a free-past-trial student
   would press Finish and get **silence**. Fix the unconditional catch **in the same PR**.
3. **`#578`'s LIVE-VERIFY DISCHARGES THERE.** Not dischargeable from a worktree: `isStubMode()`
   returns before `buildUploadParts`, so **a stub run never enters the interleave.** It needs a real
   key and a real student trigger.
4. **`SurfaceHistory` is GENERIC**, takes a `SessionSurface`, and consumes `progressStore` without
   computing or persisting. **Adding Quick Practice may be nearly free -- and if it is not, that is a
   finding to report,** because the cheapness of that half rests on it.
5. **Cut it from TRUNK, never stacked.** A stacked PR and its base each see the other in
   `lane_overlap.mjs` and **neither can merge, in either order** (#608/#609, Wave 5D).

### 0b - STILL OWED BY THE COFOUNDER

**`TELEMETRY-1`** (gates the thinking budget AND ends the cost guessing) - **`WARM-GATE-1`** (gates
`DATABASE_URL` returning) - **`MASTER_TRACKER.md` content.**

### 0c - OPEN AND THE OWNER'S, NOT A LANE

`#615` META-3 (sitemap + canonical) - `#616` NAME-1 v2 (the login door rework).
**`AUTH-1` is NOT queued** -- the name/link work moved to a new cofounder session.

### 0d - PROCESS RULES EARNED. DO NOT RE-LEARN THEM.

- **`gh pr ready` IS THE OWNER'S STEP.** Lanes push DRAFTS and stop.
- **DO NOT STACK PRs.** See 0a.5.
- **A MUTATION MUST BE PROVEN *APPLIED*** (`mutated-sha != baseline-sha`) **before its red counts** --
  and **prove the runner actually RAN.** Two separate silent-runner traps were hit and caught this
  wave: a CRLF pattern that matched nothing, and `execSync` spawning a shell wrapper so vitest never
  executed.
- **STAND-DOWN KILLS ONLY THE LANE'S OWN WORKTREE PATH.** An over-broad `*LT-worktrees*` glob could
  have killed a concurrent lane's processes on 2026-08-05. **Scope it to the lane, unconditionally --
  the safety must not depend on who else happens to be running.**
- **SHIP THE SPEC, FLAG THE DOUBT, DO NOT SILENTLY IMPROVE.**
- **`CLAUDE.md`'s "190 checks" is NOT STALE** -- it self-dates and says read it from the run. Reading
  196 is that instruction working. **Three lanes have flagged it; all three were wrong.**

---

## PREVIOUS -- 2026-08-05 (post-#606-#609, WAVE 5D). Superseded by the block above.

### 0 - WAVE 5E RUNS FOUR LANES. OWNER-RULED.

Trunk `51f7712`. Zero open PRs. All four Wave 5D lanes verified ON TRUNK BY CONTENT, not by PR state
(this repo squash-merges, so `merge-base --is-ancestor` on a PR head is the wrong test).

1. **`BATCH-1b`** -- spec coming from the cofounder; `#606` unblocked it by lifting the
   `quickPracticeSessionService.ts` ban. **Do not improvise the spec.**
   WARNING for whoever writes it: the ban was buying the **double-write hazard** -- one graded set
   must produce ONE record and ONE payload. A second writer surfaces as duplicated attempts in
   Mistake Intelligence, which is the store the tutor reads. That property is now pinned by
   `quickPracticeSessionService.persist.contract.test.ts`; **do not weaken it.**
2. **Telemetry instrumentation** -- **GATES `SERVER-1` section 2.** See
   `[FU-TELEMETRY-NO-CALL-CLASS-NO-PERCENTILES]`. `/api/admin/token-telemetry` answers but returns
   **totals, not a distribution**, and **83 of 84 calls are `unclassified`** (only `tutor` is tagged).
   Most of that sample was warm-pool GENERATION, so **budgeting the grader off it budgets the wrong
   workload.** Needed: per-call-class tagging and **p90 PER MARKS-BAND** -- not p50/p90/p99, and
   emphatically not a mean, which tells you nothing about the tail.
   Measured and worth carrying: **average grading latency 17.0 s**, so the 17.3 s in the owner HAR
   was **the norm, not an outlier**; thinking is **80.9%** of output-rate tokens.
   WARNING: counters are **per-process and reset on redeploy**, so an accrual window only accrues if
   nothing ships. Capture a reading before each merge.
3. **Warm-pool startup gate + schema** -- **GATES `DATABASE_URL`.**
   `[FU-WARM-POOL-STARTUP-PREWARM-NOT-GATED]`. **`DATABASE_URL` IS NO LONGER AN OWNER TASK. IT IS A
   LANE.** `WARM_POOL_TOP_UP_INTERVAL_MS=0` disables the **recurring** top-up only; a separate
   **one-time STARTUP pre-warm is ungated** and began a 312-combination run. Only an unrelated
   failure (the schema had never been created, so every combination erred at the count step) kept
   spend flat. **With a populated schema it would have proceeded.** Gate the startup path AND create
   the schema before any second attempt.
4. **`AUTH-1` -- ALONE, with zero other open PRs.** `AuthContext` is `vi.mock`ed in ~25 files, every
   one a complete replacement, and its key set is pinned by **exact equality**, so it fails on
   **addition** -- reddening files the lane never opens. Three of the 25 are `PracticePage` tests.
   Carries a live defect: **nothing links to `/sign-up`, so every account is created with no
   `displayName`.** `[FU-AUTH-SIGNUP-ROUTE-UNREACHABLE]`

**Plus one small owner-directed fix:** `PublicLegalFooter`'s default contrast --
`[FU-LEGAL-FOOTER-REST-CONTRAST]`, 4.49:1 rest against a 4.5:1 AA threshold and **1.42:1 on hover /
`:focus-visible`**, where the link vanishes exactly when a keyboard user selects it. **Fix in the
COMPONENT, not per host** (`#969ea9` = 6.59:1 / 17.84:1), which makes `#609`'s override redundant.

### 0a - PROCESS RULES EARNED IN WAVE 5D. DO NOT RE-LEARN THESE.

- **`gh pr ready` IS THE OWNER'S STEP.** Lanes push DRAFT PRs, read their own CI run, and stop. The
  model said lanes never mark ready; it never said who does, and **four PRs sat mergeable-but-draft.**
- **A SUBAGENT COMMITS AND PUSHES A DRAFT. IT NEVER MARKS READY, NEVER MERGES, NEVER PUSHES TO TRUNK,
  NEVER DELETES A BRANCH.** The operating model contradicts itself here -- its section 1 says "pushes
  as draft, reads the CI log", its section 6 says "stop before commit". **Section 1 is correct;
  section 6 should read "stop before MERGE."** Owner-ruled 2026-08-05.
- **DO NOT STACK PRs IN THIS REPO.** `[FU-LANE-OVERLAP-SYMMETRIC-DEADLOCK-ON-STACKED-PRS]` --
  `lane_overlap.mjs` compares every open PR against every other, so **a stacked PR and its base each
  see the other** and **neither can merge, in either order.** Recovery without `--admin`: close the
  stacked PR, **re-run the base's Lane Overlap** (closing a PR does NOT re-trigger checks on another
  -- same lesson as `#593`), merge the base, reopen, `gh pr update-branch`, merge.
  **Either wait for the base to merge, or scope the second lane so it does not need the first's files.**
- **A MUTATION MUST BE VERIFIED *APPLIED* BEFORE ITS RED/GREEN IS EVIDENCE.** Snapshot the SHA,
  mutate, **assert mutated-sha != baseline**, run, restore from a byte snapshot, assert sha ==
  baseline. Most files here are CRLF; a line-anchored pattern ending `\n` **silently matches nothing**,
  and verifying only the restore cannot catch it. **That failure mode accuses a GOOD test of being
  fake** -- you delete real coverage on its strength.
- **`CLAUDE.md`'s "190 checks" is NOT STALE.** It reads "as of 2026-07-28; the count GROWS; read it
  from the run." Reading 196 is that instruction **working**. Three lanes have now flagged that file
  and all three were wrong. **Do not edit it.**

### 0b - TWO CLOSED ITEMS. DO NOT RE-SCOPE EITHER.

- **`[FU-EFF-RESPONSE-SCHEMA]` is CLOSED -- it shipped in `#559` (PR-C2) and was never needed.**
  Verified on trunk with the chain quoted at every hop: constants at `:167`/`:212`/`:266`, wired at
  `:595`/`:888`/`:1385`, reaching the wire at `geminiClient.cjs:392`; `callGemini` has three call
  sites and **every one carries a schema**; 18 contract tests, one asserting it is SENT.
  **The "MI is built on noise" framing is RETIRED. Grading output has been constrained since #559.**
  The wrong claim reached three documents; it was inferred from `responseMimeType` present without a
  schema -- **one line read, twelve unread.** Struck, not deleted, per the precedent at
  `LazyTopper_Cost_Pricing_Analysis_v1_1.md:105-110`.
- **`checkSolution.cjs` is NOT forbidden by any gate** and has not been since Wave 3 PR-C1. Any
  document still saying otherwise is stale. The complete map is **three** `const FORBIDDEN = [`
  arrays, all under `lazytopper/scripts/ops/`: CONV (6), OVL (3), QP-OVL (4).
  **`ResultsScorecard.tsx` is still banned by BOTH C&I gates, so `BATCH-2` needs two amendments in
  ONE PR plus a from-scratch component suite** -- it has no component test today.

### 0c - PAY-1 IS BLOCKED ON ONE DECISION ONLY

Razorpay Phase 1 is **done and proven, not merely configured**: test keys generated then **rotated**
after being exercised; webhook registered and Enabled with its secret set; all three env vars in
Railway; and **verified by a live `POST /v1/orders`** that returned a real test order.
**The only blocker is the plan shape** -- one-time "till boards" vs recurring; the owner is taking a
day. **If one-time: no e-mandate, no Razorpay Subscriptions, and PAY-1 is roughly HALF the originally
scoped build** -- create-order, a webhook with signature verification and idempotency, and a
firebase-admin write to `subscriptions/{uid}`. `firestore.rules:117` already restricts browser writes
to `tier in {free, trial}`, **so only a server write can grant Premium.** The entitlement record needs
no redesign.

### 0d - A DESIGN CALL THE NEXT LANE MUST NOT UNDO

**`[FU-LEGAL-CONSOLIDATE-UNDER-ONE-ROOF]`.** The owner judges the public-landing footer harmful to a
designed page and prefers legal under one roof, reached from the avatar and the door. **Merged for
now; he verifies live, then relocates.** ** The compliance point is the COLLECTION point -- the
sign-up door, which already links and is pinned by a test.** The landing and pricing footers are
belt-and-braces. **Whatever the design becomes, the policy must stay reachable from the door before
the button is pressed.**

---

## PREVIOUS — 2026-08-04 (post-#601–#604, WAVE 5C). Superseded by the block above. NOTE: its section 0 scoped Wave 5D as ME-PROGRESS + NAME+LINK + BACKNAV, A LANE SET THAT NEVER RAN.

### 🛑🛑 0 · WAVE 5D — FOUR LANES, NOT SIX. OWNER-RULED.

**`ME-PROGRESS` and `NAME+LINK` were BUILT-READY but deliberately NOT merged in 5C — they HEAD 5D.**

1. **`ME-PROGRESS`** — converge `/me` onto one responsive `MeProgressPage`, deleting `DesktopMePage`
   and `MobileMePage`. **Its two merge gates are now SATISFIED** (`FORBID-4` #601 and `GATE-3` #602
   are both on trunk).
   - ⚠ **`App.tsx` is no longer a forbidden zero-diff — but `lane_overlap.mjs` `GATED_FILES` still
     holds it under OWNER REVIEW.** The lift changed the *protection*, not the review.
     `[FU-APPTSX-OWNER-REVIEW-GATE-SURVIVES-LIFT]`
   - ⚠⚠ **THE SPEC'S §5 GATED-CTA PARAGRAPH IS OUT OF DATE.** It says gated CTAs *"will show their
     gates — that is correct behaviour."* True in July; **GATE-3 has since shipped the locked CTA.**
     `/me`'s Topic Hub and Full Mock CTAs must **MATCH GATE-3's shipped treatment**, read from trunk.
     ★ **The prototype is authoritative where it INVENTS (the progress surface — unchanged) and
     subordinate where it must MATCH (premium CTAs).**
   - **Authorities on disk:**
     `C:/Projects/LT-worktrees/_briefs/wave5c/LazyTopper_MeProgress_Redesign_Spec_v1.0_2026-07-24.md`
     and `.../MeProgress_Final_prototype.html` (SHA `6e78b572…`). ⚠ **The prototype has three names;
     `MeProgress Final.dc.html` exists NOWHERE. Give the lane the exact path.**
2. **`NAME+LINK`** — ⚠ **RUNS ALONE, zero other open PRs.** `AuthContext` is `vi.mock`ed in ~25
   files, every one a complete replacement, and its key set is pinned by **exact equality** — it
   fails on **addition**. Carries a live defect: **nothing links to `/sign-up`, so every account is
   created with no `displayName`.** Ship §1 even if §3 is blocked.
3. **`[FU-UPGRADE-SHEET-PRICING-BACKNAV]`** — **NEW, from this wave's live-verify.** *"See plans"*
   navigates to pricing, and **pricing's back button goes HOME**, carrying neither
   `state:{back,backLabel}` nor `?source=&returnTo=`. **A student two questions into a practice set
   who declines to buy loses their place.** ⇒ *the "this stopped working" failure GATE-2 exists to
   prevent, one screen later.* Belongs with GATE-3's follow-ups.
4. **Owner's pick** — PAY-1/PAY-2 remain blocked on Razorpay test keys **and** the plan-shape
   decision (one-time "till boards" vs recurring); `lib/*` deletion remains blocked on SCOUT-1.

### 🛑 0a · SYLLABUS DOCTRINE — CORRECTED THIS WAVE, DO NOT RE-LITIGATE

**`CLAUDE.md`:90's parenthetical was STRUCK** in this wave's handoff PR.

★ **THE GUARD BANS SUB-TOPICS, NOT CHAPTERS.** It matches the `subtopic:` field value, **exact and
full-string**, and has **no concept of a banned topicKey or filename**. **`Heredity`, `Mendel's
contribution`, `Laws of Inheritance` and `Sex Determination` are RETAINED and board-assessed** for
2026-27; it is the **Evolution** sub-topics that are excluded. **A filename that looks like a
doctrine violation (`heredity.pack1.ts`) is not one** — that misreading produced the phrase
*"banned-topic packs"* and cost a wave of confusion.
★ **`syllabusGuard.ts` IS 2026-27** (`year: "2026-27"` ×2, from the official CBSE PDFs). **It was
never on 2025-26.** Recorded so nobody re-asks.

⚠ **`[FU-SYLLABUS-TRUTH-IN-TWO-PLACES]`** (supersedes `[FU-SYLLABUS-GUARD-FORMATIVE-ONLY-BANK-BLINDSPOT]`)
— **`syllabusGuard.ts`'s `RULES` array is HARDCODED TypeScript and does NOT read
`cbse10Registry_2026_27.json`.** So 2026-27 syllabus truth lives in **two hand-maintained places, one
executable and one declarative, with NO test that they agree.** ★ **That is the defect** — not "the
guard forgot Motor/Induction"; the ~28 board-excluded-but-live questions are a **symptom**.
**Fix: make the guard DERIVE from the registry.** **Owner-ruled: log it, do not fix mid-wave, and do
NOT remove those questions by hand** — no executable rule bans them, so removing them would be
guessing in the opposite direction.

### 🛑 0b · TWO ENTITLEMENT RULINGS — RECORD, DO NOT "FIX"

- **Trial-period grading is INTENDED** — a marketing hook — **and still requires sign-in.** Not a defect.
- **`[FU-GATE3-SIGNED-OUT-GRADING-FAILS-OPEN]` is LATENT, not live.** The **server** fails open for
  unauthenticated callers (anon POST returns 400 from the handler, not 402), **but no student path
  reaches it** — the client login gate fires at every action CTA. **curl-only, capped 3/day by the
  anon cap, Gemini pennies, no revenue.** GATE-3's signed-out carve-out is still correct, for a
  different reason: it avoids showing 🔒 to a visitor who could sign in and use the feature.

---

## PREVIOUS — 2026-08-04 (post-#595–#598, WAVE 5B). Superseded by the block above.

### 🛑🛑 0 · THE ONE ITEM THAT IS NOT A CODE LANE — `BANK-1`, AND IT IS THE OWNER'S SUBJECT

⚠⚠ **`cbse10Registry_2026_27.json` IS THE AUTHORITATIVE SYLLABUS REGISTRY. These students sit the
2027 boards. `cbse10Registry_2025_26.json` IS THE WRONG FILE.** Owner ruling, 2026-08-04. **Anything
deriving syllabus scope from the 2025-26 file is deriving it from the wrong year.**

**`BANK-1` — RULED AND SPECCED, WAITING.** Four unimported science packs in `lib/shared-data`:
- ❌ **DELETE `heredity.pack1` and `magneticEffects.pack1`** — mismatched solution steps, **24 of 42
  boilerplate explanations.**
- ✅ **WIRE `heredity.pack2` and `magneticEffects.pack2`** — ~97 questions, sound.

> ⚠ **THIS CORRECTS AN EARLIER FRAMING, AND THE CORRECTION MATTERS.** SCOUT-1 flagged these as
> *"banned-topic packs on trunk"* against CLAUDE.md §5. **That framing was wrong: the content is IN
> syllabus for 2026-27.** The real defect was **solutions that do not match their questions.**
> ⇒ *A file name that looks like a doctrine violation is not one. The owner is the sole content
> authority and this is exactly why the ruling was his.*

### 1 · THE LANE QUEUE, IN ORDER
1. **`BANK-1`** — above. Content, owner-specced.
2. **`CI-DOCS`** — ▶ **ITS GATE IS NOW MET** (#595 and #596 merged and closed). Brief:
   `C:\Projects\LT-wave5b\specs\SUBAGENT_CIDOCS_docs_fast_path_v1.1.md`.
   ⚠ **It SPLITS, it does not TRIM** — a fast path for mid-wave docs PRs, **the full bar retained
   deliberately for the wave-closing one, because that is the project's ONLY integration run.**
   ⚠⚠ **TRIAGE `#599` FIRST** (dependabot, `actions/checkout` 5→7). It touches `.github/workflows/`.
   **`lane-overlap` matches EXACT FILE LISTS, so it collides only if `#599` touches
   `quality-gate.yml` itself — VERIFY THAT, do not assume either way.**
   ⚠ **Also wire SEC-1's two new `.cjs` suites into the CI chain** — they are green locally and
   **ungated in CI** because wiring needs `lazytopper/package.json`, which is CI-DOCS'.
   `[FU-SEC1-CI-WIRE-SERVER-TESTS]`
3. **`GATE-3`** — ONE lane: FORBID-3's amendment **+** the `useSubscription` test-setup change **+**
   the `entitled` prop **+ the parents that pass it** (`MockViewGate`, `PracticeLimitGate`,
   `RequireAuth`, `TrialBanner`, `App.tsx`). **Any subset ships a locked CTA nothing renders — that is
   MOUNT-NOT-LIVE, the defect the owner caught with `MentorSolveDrawer`.** **`#598` is NOT reopened.**
4. **`NAME+LINK`** — `[FU-AUTH-SIGNUP-ROUTE-UNREACHABLE]`, below. Small, and it is corrupting real
   student data every day it stands.
5. **`ME-PROGRESS`**, then the payment lanes.

### 🛑 2 · `[FU-AUTH-SIGNUP-ROUTE-UNREACHABLE]` — FOUND BY USING THE PRODUCT, NOT BY A GATE
The name field **exists and works** (`Login.tsx:1943`, rendered when `intent="create"`). **But nothing
in the product links to `/sign-up`** — it appears in exactly **two** places on trunk: the `App.tsx`
route and a comment. **`/login` is linked from eight files.**
⇒ **Every student enters via `intent="signin"`, which has no name field, so EVERY NEW ACCOUNT IS
CREATED WITH NO `displayName`** — putting a raw email address into the six surfaces PR-B2 fixed.
> ★ **AUTH-3 correctly PRESERVED the field; the one-door redesign ORPHANED the route to it.**
> **`MOUNT ≠ LIVE`, one layer up: the component is reachable, the page is not.** Neither lane was
> wrong on its own terms, and no gate can see a route nobody links to.

### 3 · THREE MORE NEW FINDINGS — none blocking
- **`[FU-GRADING-LATENCY-17S]`** — a production `check-solution` took **17.3s**, another 7.0s (owner
  HAR, 139 requests). ⚠ **The batch-grading arc makes this worse before better.**
- **`[FU-COOP-BLOCKS-POPUP-CLOSED-CHECK]`** — four `Cross-Origin-Opener-Policy would block the
  window.closed call` errors per session. ⚠ **NOT SEC-1's doing** — the header was present the previous
  morning. COOP `same-origin` conflicts with Firebase `signInWithPopup`, i.e. **Google sign-in.**
  Works today; **the kind of thing a browser update breaks.**
- **`[FU-USER-PROGRESS-BARE-PATH-STILL-ANSWERS]`** — `/api/user/progress` (no subpath) returns **400,
  not 404**, while `/xp` and `/streak` correctly 404. **Something still answers the bare path; the
  cofounder explicitly declined to guess what.**
- ✅ **`[FU-DBSYNC-CLIENT-CALLERS-DEAD]` — CONFIRMED LIVE.** The owner's HAR shows exactly one failure
  in 139 requests: `POST /api/user/progress/focus → 404`. **PG-1's prediction, observed.** The client
  still calls deleted routes every session. **The server side is gone; the client still calls it.
  This is NOT "the Postgres layer is removed."**

### 4 · ⚠ THE BUILD-PATH RULE THAT NOW BINDS EVERY LANE
`#593` deleted the stale `lazytopper/package-lock.json` — **Dependabot alerts 179 → 103, Clerk 3 → 0,
finishing the June teardown.** Vercel's install command became `pnpm install --frozen-lockfile`, so
**all four build paths — Docker, CI, Vercel, local — now install exactly what the lockfile pins.**
⇒ ⚠⚠ **A MANIFEST CHANGE WITHOUT A MATCHING `pnpm-lock.yaml` UPDATE NOW FAILS THE VERCEL BUILD TOO,
not just CI.**

### 5 · ⚠ REISSUE THE FORBIDDEN MAP — it is stale
`LazyTopper_FORBIDDEN_MAP_2026-08-02.md` was derived at `c557059`. **CONV no longer lists
`SolutionChecker.tsx`** (FORBID-1 landed after); every other row still matches. **SEC-1 and GATE-2
re-derived it independently and agreed — which is why the staleness cost nothing.**
⇒ **Reissue at current trunk WITH THE DERIVATION SHA ON ITS FACE.** *A map is a derived value, and a
derived value outlives the facts it came from.*

### 6 · STILL OWED, OWNER-ONLY
- ⚠ **`og-image.png` RE-EXPORT.** The SVG rendered `lazytopper.app` **as text inside the image**; the
  PNG is untouched and **no text scan can verify a bitmap.** If it was exported from that SVG, **every
  share card still carries the dead domain.** `[FU-OG-IMAGE-PNG-REEXPORT]`
- **`[FU-AUTH-VERIFY-EMAIL-DELIVERABILITY]`** — verification mail lands in Spam. Needs a Firebase
  custom action-handler domain on `lazytopper.com` + authenticated SMTP. **Pre-launch blocking, and no
  agent can close it.**

---

## NEXT — 2026-08-03 (post-#579–#582, WAVE 5A). Read this block first.

**Four PRs on trunk: #579 #580 #581 #582.** The P0 server-side paywall is closed and owner
live-verified; the auth door is one door with a verified email and owner live-verified. The wave's
own subject is recorded in `CURRENT_STATE.md`: **a merged, green, CORRECT fix that never shipped —
`MERGED` and `DEPLOYED` are different states.**

⚠ **The Wave 4 and Wave 3 blocks below are NOT superseded.** The `[FU-FOUNDING-FLAG-NOT-WIRED-TO-MONTHLY-INLINE]`
HARD GATE is still in force, unchanged, and is deliberately not restated here — read it there.
*(Two copies of a doctrine can drift; the board's own Standing Rule 2 prefers one authoritative entry.)*

### 🛑🛑 0 · BEFORE ANYTHING ELSE — `MERGED` IS NOT `DEPLOYED`

**Vercel (frontend) and Railway (backend) build independently from the same trunk, and this wave they
diverged for two hours.** A merge confirms neither. **Any change spanning both must have BOTH
deployments confirmed before it is called verified — by asking the running system, not by reading a
dashboard.** Fetch the live bundle and grep it; hit the live endpoint.

⚠ **Vercel "Redeploy" rebuilds the ORIGINAL commit, not the branch tip** — it cannot pull in a newer
merge and *it looks like it should.* ⚠ **Branch protection means a Deploy Hook is the ONLY manual
trigger** (a direct push to trunk is correctly refused, `GH013`). The owner has created one and will
rotate it. → `[FU-DEPLOY-SPLIT-RAILWAY-VERCEL-DIVERGENCE]` · `[FU-DEPLOY-HOOK-IS-THE-ONLY-MANUAL-TRIGGER]`

### 🛑 1 · THE TWO LAUNCH-BLOCKING ITEMS. Neither was visible to any gate, and they are not the same kind of work.

1. ⚠⚠ **`[FU-UPGRADE-MODAL-SELLS-RETIRED-FEATURES]` — the paywall is selling four things the product
   no longer ships.** The "Choose a Plan" modal lists **Smart Study Planner, Daily Focus Mix, Full
   Analytics Dashboard** and Chapter Hub. **Study Plan, Daily Mix and Dashboard are RETIRED
   SURFACES** — the standing rule is that a reference to them is evidence of *deadness, not
   liveness*. **A student is being asked for ₹599 against them.** *This is the anti-fabrication
   doctrine applied to commerce.*
   > ⇒ **THE FIX BELONGS IN GATE-2's SPEC, NOT A SEPARATE LANE.** GATE-2 replaces this modal;
   > a separate lane would collide with it on the same file and land the wrong one second.
2. ⚠⚠ **`[FU-AUTH-VERIFY-EMAIL-DELIVERABILITY]` — OWNER / DNS WORK, NOT AN AGENT LANE.** The
   verification mail lands in **Spam**; Gmail cites prior spam reports against
   `lazzyy-topper.firebaseapp.com`. **A domain-reputation problem sitting on a BLOCKING gate:** a new
   email/password student cannot enter until they click a link in a folder they will not open.
   **Google and phone bypass it, so it is invisible in owner testing while affecting every email
   student.** Fix = a Firebase **custom action-handler domain on `lazytopper.com`** + authenticated
   SMTP. **Pre-launch blocking. No agent can close this.**

### 2 · WAVE 5B — THE PLAN. **NOT DISPATCHED.** Nothing below is a live instruction.

1. **GATE-2 — the upgrade sheet.** Carries `[FU-UPGRADE-MODAL-SELLS-RETIRED-FEATURES]`,
   `[FU-UPGRADE-MODAL-NO-BASIC-EXIT]`, `[FU-GATE-COPY-STILL-READS-AS-ERROR]`.
   > ⚠⚠ **IT MUST *EXTEND* GATE-1's EXISTING 402 BRANCH IN `src/ai/aiClient.ts`, NEVER ADD A SECOND
   > BESIDE IT** — the second silently wins, and nothing gates that.
   ⚠ **Its spec must carry GATE-1's two-stage tier derivation VERBATIM** (`repair` first, `expiry`
   second). **The client half must not re-derive it differently**, and both directions are wrong: an
   elapsed `tier:"trial"` is effectively free, and an unelapsed `{tier:"free", plan:"trial_7day"}`
   with a server-pinned start is effectively trial. **FORBID-1 has cleared its `SolutionChecker`
   blocker.**
2. **META-1** — `<link rel="canonical" href="https://lazytopper.app/">` is live **right now** on a
   domain never owned, and is suppressing search presence today.
3. **PG-1 — delete the dead Postgres layer.** Server-only. ⚠ **The `server/index.cjs` unwiring of its
   seven handlers must be in the SAME ATOMIC PR** or the server fails to boot on `require`. Its
   `DATABASE_URL` half is owner infra. `/api/user/progress` **503s on every real session** —
   confirmed in a production HAR, not inferred.
4. **`quality-gate.yml` stale counts — its OWN small PR.** ⚠⚠ **DO NOT TOUCH `CLAUDE.md`. It is
   CORRECT.** Three lanes this wave reported §6a as stale and **all three were remembering, not
   looking** — the file has read `SIX suites / 190 checks` since #572. The stale copy is
   `.github/workflows/quality-gate.yml` (`5 suites, 175/175` above a step reporting 28/190, and
   `59 suites` where CI runs 96 files). **A workflow is not a doc, so it cannot ride a handoff PR.**
5. **CI-DOCS** — now unblocked; SUPPLY-1 and FORBID-1 are both merged. ⚠ **It SPLITS, it does not
   TRIM:** a fast path for MID-WAVE handoffs, **the full bar retained deliberately for the
   WAVE-CLOSING one** — see §4.

⚠ **BATCH-1b remains BLOCKED** behind `FORBID-2` (QP-OVL bans `quickPracticeSessionService.ts` as a
zero-diff FORBIDDEN entry). **Write `FORBID-2` alongside it, not a wave early** — *lifting a ban a
wave before the need is the same error as the blanket ban.*

⚠ **TRIAGE THE FIVE DEPENDABOT PRs (#583–#587) BEFORE ANY `package.json` OR WORKFLOW LANE.**
`lane-overlap` fails on a shared path against **every** open PR. They do not touch `handoff/**`, so
this handoff was clear — but item 4 and item 5 above **will** collide with them.

### 🛑 3 · OWNER ACTIONS — and the list is NOT what the SUPPLY-1 spec said

⚠⚠ **`#579` DOES NOT CLOSE THE SUPPLY-CHAIN ITEM.** `dependabot.yml` configures **VERSION** updates
only (*"a newer release exists"*). It **cannot** configure **SECURITY** updates (*"a CVE was
published against what you use"*). **Until the two toggles below are on, #579 delivers routine bumps
and NO vulnerability response at all.**

- ⚠ **Settings → Code security → enable Dependabot ALERTS.**
- ⚠ **Settings → Code security → enable Dependabot SECURITY UPDATES.**
- *(Lower value: secret-scanning non-provider patterns, secret-scanning validity checks.)*

★ **Secret scanning and push protection — which the spec named as the outstanding pair — were ALREADY
ENABLED.** ⇒ **recorded as a SPEC ERROR CORRECTED BY THE LANE, not as a lane finding.** *A checklist
derived from memory is wrong in both directions at once, and the "already done" half is the more
dangerous one, because it reads as confirmation.*

- **Rotate the Vercel Deploy Hook** when convenient; it is currently the only manual deploy trigger.
- **`[FU-AUTH-VERIFY-EMAIL-DELIVERABILITY]`** — the DNS/SMTP work in §1.2 above.

### ★★ 4 · THE WAVE-CLOSING HANDOFF PR TAKES THE FULL CI BAR — BY DESIGN, NOT BY OVERSIGHT

**`CI-DOCS` is not built, so no fast path exists — and even once it ships, this PR keeps the full
bar.** A product PR's CI runs against **its own base**, so lanes built in parallel are **never
compiled together until something merges both.**

> ★★ **THE WAVE-CLOSING HANDOFF PR IS THIS PROJECT'S ONLY INTEGRATION RUN.** Precedent: #574 and
> #575 — two P0 fixes — reached production having **never been tested together**; their runs showed
> **1,091** and **1,088** tests, and the docs PR that followed showed **1,097**, a number neither
> could produce.

⇒ **Read the vitest and matrix counts on that PR as the integration SIGNAL, and quote them.** If it
goes red, that is the integration run doing its job.

### ★★ 5 · METHOD RULES THIS WAVE ADDED OR HARDENED — in force now

- **`MERGED` IS NOT `DEPLOYED`, AND TWO TARGETS CAN DIVERGE.** See §0. **Ask the running system.**
- ★★ **A GREEN CI RUN IS EVIDENCE ONLY ABOUT WHAT IT EXECUTED — and its sequel: A MERGE IS EVIDENCE
  ONLY ABOUT THE REPOSITORY.** GATE-1's 43-test suite was invisible to CI, proven by a grep returning
  zero **with a control on an already-wired sibling in the same log.** *"The count changed" is not
  "the count changed because of my edit."*
- ★★ **GIT-BASED RESTORE VERIFICATION IS INVALID ON A FILE THE PR IS ITSELF ADDING.**
  `git checkout --` and `git diff` are **both no-ops on an untracked file** — three mutations
  accumulated silently while a harness printed `RESTORE VERIFIED: YES`. **Use byte snapshots and
  SHA comparison, and say HOW you verified, not that you did.**
- ★★ **TWO WORKFLOWS FIRE PER PR, AND "LANE OVERLAP" GATES NOTHING.** Reading a green tick off the
  wrong run learns nothing. **Quote the Quality Gate run id.** → `[FU-CI-TWO-WORKFLOWS-PER-PR]`
- ★★ **A STALE VALUE'S BAN LIVES WHERE YOU LOOK FOR IT, NOT WHERE YOU REMEMBER IT.** Three lanes
  mis-cited `CLAUDE.md`, which had been correct since #572. The one lane that **enumerated** found
  the real copy in a workflow nobody had named.
- ★★ **AN EFFECTIVE TIER IS A DERIVATION, NOT A FIELD.** Reading the raw `tier` would have served
  every expired trial **and** locked out every mid-trial student — both failure directions at once,
  from one plausible reading of a spec.
- ★★ **EVERY ABSENT ASSERTION NEEDS A POSITIVE CONTROL THAT RENDERS THE THING.** Renaming a CSS class
  made a negative assertion go vacuous **and still pass**; only the control caught it.
- **A SPEC ERROR CORRECTED BY A LANE IS RECORDED AS A SPEC ERROR**, never absorbed as a lane finding.
  *The distinction is what stops the wrong version being carried forward.*
- **AN INSTRUCTION THAT IS WRONG IS RECORDED AS WRONG.** The `stop before commit` line in every Wave
  5A spec was contradicted by six passages in the same documents. **A silently-correct value teaches
  nothing; the next spec author writes the same line again.**
- **A SUBAGENT WRITES ITS FULL REPORT TO DISK BEFORE COMPOSING ITS RETURN MESSAGE** — standing since
  Wave 4, observed by all five lanes this wave. ⚠ Note the harness **refuses the `Write` tool for
  `.md` from a subagent**; only the shell works.

---

# (previous) Updated: 2026-07-31 (post-**#566–#575 — WAVE 4**, ten PRs under a controller + subagent model. Trunk `fcdbfa65`. TWO owner live-verifies owed, one of which is the only proof of the mobile hotfix. Three lanes are SPECCED AND DELIBERATELY NOT STARTED — see below.)

## NEXT — 2026-07-31 (post-#566–#575). Read this block first.

**Ten PRs on trunk: #566 #567 #568 #569 #570 #571 #572 #573 #574 #575.** A launch-blocking P0 (no new student could get a trial) and a live mobile crash are both fixed and **both owe a live-verify**. The wave's own subject is recorded in `CURRENT_STATE.md`: **four guards and gates that reported success while inspecting nothing.**

⚠ **The Wave 3 block below is NOT superseded. Its `[FU-FOUNDING-FLAG-NOT-WIRED-TO-MONTHLY-INLINE]` HARD GATE is still in force, unchanged, and is deliberately not restated here** — read it there. *(Restating it would create two copies that can drift; the board's own Standing Rule 2 prefers one authoritative entry.)* **In one line: DO NOT SET `FOUNDING_OFFER_OPEN = false` until the MONTHLY-INLINE lane has landed.**

### 🛑 1 · OWNER LIVE-VERIFY QUEUE — the top of the list, and one item is not substitutable

Two merged fixes are **not closed** until a human runs them on the real product. **No gate can settle either**, and for #575 that is a structural fact, not a scheduling one.

1. **#574 — a FRESH SIGNUP lands on `tier: "trial"`.** The P0 was that every new student silently downgraded to free.
2. **#574 — an EXISTING BROKEN ACCOUNT repairs to `"trial"` on next open, with `trialStartDate` UNMOVED.** The repair is read-back normalisation and must be seen to self-heal. ⚠ **`trialStartDate` unmoved is the assertion** — if it moves, the immutability SEC-2 exists to enforce has been broken by the repair.
3. ★★ **#575 — mobile `/browse` as a RETURNING student, WITHOUT CLEARING SITE DATA.** Close the tab, reopen, and let Firebase restore the session from IndexedDB.
   > **THIS IS THE ONLY PATH THAT PROVES #575.** A fresh sign-in NAVIGATES to `/browse` with the user already present and **never crosses the boundary that crashes.** Clearing site data does not "reset the test" — **it removes the test.**

★ **And the general rule this wave earned: LIVE-VERIFY MEANS BOTH SURFACES, AND AT LEAST ONE SESSION WITH EXISTING STATE.** Every automated test in this repo starts from clean state, so a bug that needs accumulated state is invisible to all 1,082 of them.

*(Carried, still owed: **D1 (#557)** — `hasPhoneLinked` against a real phone-linked Firebase account. → `[FU-D1-PROVIDERIDS-UNPROVEN-LIVE]`.)*

### ★★ 2 · THREE LANES ARE SPECCED, FILES ON DISK, AND DELIBERATELY NOT STARTED

**`AUTH-3`** (`SUBAGENT_AUTH3_one_door_verified.md` — one door + blocking email verification), **`BATCH-2`**, and **`NAME+LINK`**. All three have instruction files written and ready in `C:\Users\Chetan\OneDrive\Desktop\diff\`.

> ★★ **WHY THEY WERE NOT STARTED — THIS IS A DECISION, NOT AN OVERSIGHT. Read it before assuming the wave ran out of things to do.**
>
> **Starting a lane at 40% remaining context and stranding it mid-way is the exact failure this operating model exists to prevent. It has already cost this project three agents.** A half-built lane is worse than an unstarted one: it leaves a diff on disk that the next reader will find and trust, and its author is gone before anyone can ask what it was doing. ⇒ **the three lanes were left whole, specced, and unstarted for a FRESH controller with full context.**
>
> ★ Corroborated twice in the written record: two Wave 3 agents at ~4–7% remaining context **each mislabelled their own PR number**, reporting the other's — *"the failure was not competence, it was an agent holding the plan while spending its last context on evidence."* And this wave, a blocked lane (BATCH-1) **wrote nothing, gated nothing and removed its worktree**, which is the correct discipline: *no half-built diff left for someone to find and trust.*

**`AUTH-3` is unblocked and is the natural first pick.** Its deciding empirical question is **answered**: `accounts:signUp` against an existing address returns **`EMAIL_EXISTS` (HTTP 400)**, so a create attempt is still distinguishable even though `signInWithEmailAndPassword` returns the ambiguous `INVALID_LOGIN_CREDENTIALS` for both wrong-password and no-account under Email Enumeration Protection. ⇒ **the flow INVERTS: sign-in first, then create-as-probe**, and because step 2 is a **COMMITMENT rather than a probe**, the *"no account found — create one?"* confirmation is **dropped** — it would disclose non-existence and reopen by hand the leak Enumeration Protection closes.
⚠ **Do NOT build against `LazyTopper_Auth_Onboarding_Spec_LOCKED.md` §3.2 — it is superseded** by the above. ⚠ **STILL OPEN for that lane:** whether `App.tsx`'s zero-diff freeze can accommodate a route change; if not, the `/app/sign-up` redirect must live inside the existing element.
⚠ **Two prototype files exist and they are different artefacts.** The authority for this arc is `LazyTopper_OneDoor_auth_prototype.html` (title *"One door"*). `LazyTopper_Auth_Onboarding_prototype.html` is an **earlier, different** prototype. **And remember the wave's own lesson: the prototype is not the product** — it is authoritative when a lane INVENTS visual language, wrong when a lane must MATCH it.

### ✅ 3 · `BATCH-1` — **RULED AND RE-DISPATCHED.** No longer blocked. Its findings must not be re-derived.

Per-question images in the batch grader. The original holder returned **BLOCKED with zero files written**, and **its worktree and branch are gone — so its report IS the entire lane.** It lives on disk:

- **The report:** `C:\Users\Chetan\OneDrive\Desktop\diff\report-batch1-2026-07-31.md`
- **The rulings applied to it:** `C:\Users\Chetan\OneDrive\Desktop\diff\SUBAGENT_BATCH1_RULINGS_2026-07-31.md`

**★ RULING A — transport: OPTION A.** Widen the allowlist by **exactly `lazytopper/src/ai/aiClient.ts`**, for an **additive `uploads?` field**. (B) was rejected on the lane's own argument: `handleJsonResponse<T>` is module-private and **owns the shared error contract**.
> ★★ **A SECOND, DIVERGING TRANSPORT TO ONE ENDPOINT IS A WORSE OUTCOME THAN ANY ALLOWLIST BREACH.** The allowlist exists to bound blast radius; a duplicated transport *creates* blast radius that outlives the lane. ⇒ when the two conflict, widen the allowlist by the minimum and say so — do not route around the file.

**★ RULING B — M2 is REWRITTEN, not dropped.** Mutate the map **DIRECTION** so the test can fail.
> ★★ **A GUARANTEE THAT HOLDS STRUCTURALLY STILL NEEDS A TEST — not to prove it holds today, but to FAIL WHEN SOMEONE REMOVES THE STRUCTURE THAT MAKES IT HOLD.** "It is structurally true, therefore untestable" is the reasoning that ships a test which could never go red, or no test at all. The structure is the thing under guard.

**★ THE THREE FINDINGS ARE ADOPTED, NOT RE-OPENED, AND ARE DELIBERATELY NOT RESTATED HERE.** They are recorded once, in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` — `[FU-BATCH1-BATCH-PATH-BLAST-RADIUS]`, `[FU-BATCH1-M2-STRUCTURAL]`, `[FU-BATCH1-DETECT-THIRD-IMAGE-SITE]`, plus the "zero schemas need extending" note. **Read them there.** *(Two copies of a doctrine can drift; the board's own Standing Rule 2 prefers one authoritative entry — and this section previously WAS the second copy.)*

> **Owner's assessment, 2026-07-31, recorded once:** *"The best blocked report this project has produced. It wrote zero lines and is worth more than most merged PRs: three spec defects found, one of which would have shipped a test that could never fail."*

### ★ 4 · THE COST / LEGAL ITEMS THAT ARE NOT CODE LANES

- **`[FU-RETENTION-ALREADY-MINIMAL]` — the retention question is ANSWERED and NO DELETION POLICY IS OWED.** **No answer image is persisted anywhere**; Firestore holds only `SessionRecord` summaries. ★★ **The gap runs the other way: the graded-sheet download is rebuilt from a LOCAL cache, so a student loses their sheet on eviction without ever choosing to.** ⇒ **the actionable item is "offer the PDF AT GRADING TIME"**, not a deletion policy.
- **`[FU-RETENTION-UNBOUNDED-UNBUDGETED]`** — ⚠ **storage is NOT the driver.** The concern is **READ VOLUME at scale**, and nobody has modelled it. Belongs in `LazyTopper_Cost_Pricing_Analysis_v1_1.md`, **not a code lane**.
- **`[FU-NO-DELETION-OR-EXPORT-PATH]`** — no account deletion and no data export. **DPDP Act, minor users, priority one on the external audit brief.** ★ Minimal retention **lowers the deletion exposure and does not answer export** — and *"offer the PDF at grading time"* is the nearest thing to an export path the product would have.
- **`[FU-TRIAL-DAYS-LOST-TO-P0]`** — the P0 repair restores the flag but **not the lost days**. Owner reset the affected handful in the Console. ⚠ **At volume this needs a script, and that script MUST go through a SERVER/ADMIN path, never a client one.**

### ★ 5 · THE GUARD BACKLOG — what this wave fixed, and what it left named

**Closed:** `[FU-GUARD-1-A]`, `[FU-GUARD-1-B]` (#568 — CI-grep-proven, linux verified by execution), `[FU-MOJIBAKE-GATE-CWD-BLIND-SPOT]` and `[FU-MOJIBAKE-SPECIMEN-LINES]` (#570 + #571, **resolved by SCOPING**), the CLAUDE.md half of the stale-count problem (#572), `[FU-GUARD-3-TOOLINGDOCS-MODE]` (closed by avoidance — ★ *a mode invented to let one PR pass its own guard is a bypass with a nicer name*).

**Still open and unassigned:** `[FU-ESLINT-UNRUNNABLE-IN-WORKTREE]` (★ **the highest-value one — `react-hooks/rules-of-hooks` is the rule that would have caught #575 and it currently protects nothing**), `[FU-GUARD-1-C]` (`agent3_uiux_guard` wired nowhere), `[FU-GUARD-3-POLICY-MODES-UNASSERTED]`, `[FU-GUARD-3-MOJIBAKE-REGEX-DUP]`, `[FU-GUARD-3-CWD-FRAMED-GATES]`, `[FU-GUARD-3-CI-COMMENT-STALE]`, `[FU-GUARD-3-MOJIBAKE-CLEANER-FRAME]`, `[FU-GUARD-2-TOPOLICYFRAME-COPY]`, `[FU-GUARD-2-PKGJSON-CLASSIFY-NONDETERMINISM]`, `[FU-GUARD-2-ROOT-GITIGNORE-UNCHECKED]`, `[FU-GUARD-2-MATRIX-CHAIN-MASKS-DOWNSTREAM]`, and new this wave `[FU-SQUASH-CARRIES-REBASED-BASE]` and `[FU-DEV-BROWSER-CANNOT-REPRO-AUTH-TIMING]`.

### ★★ 6 · GIT AND PROCESS DISCIPLINE — added by this wave, in force now

- **NEVER READ FROM OR PUSH FROM THE SHARED CHECKOUT `C:\Projects\Lazytopper-Production`.** A push from it dropped two merged PRs on 2026-07-30. **Every lane cuts its own worktree from a freshly derived trunk SHA** (CLAUDE.md §2a), and that is now a push rule as well as a work rule.
- ★★ **AND IT APPLIES TO THE CONTROLLER TOO, NOT ONLY TO SUBAGENTS.** This wave a controller told **three separate lanes** that `handoff/WAVE_STATE_WAVE3_ARCHIVE.md` was *"untracked scratch that exists only in the shared checkout."* **It is tracked on trunk** — it reads as `??` there only because that checkout is stale. Nothing was damaged (all three lanes left it alone, and the third checked and reported the claim false), **but a repo fact was asserted three times without being checked.** ⇒ **A controller reads git metadata rather than product source, and git metadata from a stale checkout is exactly as wrong as stale source: `git status` there reports a TRACKED file as UNTRACKED — a false negative that looks like a fact.** ★ Same checkout as the force push, and as Wave 3's stale `firestore:rules` deploy: **three incidents, one root, across two waves.**
- ★★ **REQUIRE EVERY SUBAGENT TO WRITE ITS REPORT TO DISK BEFORE COMPOSING ITS RETURN MESSAGE — NOW A STANDING INSTRUCTION, NOT A RECOMMENDATION.** A return message is the **only copy**, so a lost relay is a lost report — Wave 3's EV-1 lane has **no report at all**. ★ **And it now has its NEAR-MISS: BATCH-1's report survived THREE FAILED RELAYS and was nearly lost with its worktree** — the worktree and branch are gone, so that one file is the whole lane. *A near-miss is the version people act on; a recommendation is the version they read.* **Report first, then summarise.** → `[FU-SUBAGENT-REPORT-TO-DISK-BEFORE-RETURN]`
- ★ **RECONCILE THE MERGE-BASE DIFF AGAINST THE PR'S DECLARED FILE LIST BEFORE MERGE** — `gh pr view <n> --json files` versus `git diff --name-only <merge-base>..<head>`. **Nothing does this today**, which is how #566 declared four files and landed thirteen. → `[FU-NO-MERGE-BASE-FILELIST-RECONCILE]`
- **`--force-with-lease` IS NOT PROTECTION AGAINST YOUR OWN STALE BRANCH.** The lease asks only whether the remote moved since **your last fetch** — a fetch seconds earlier satisfies it. **It guards against someone else's push and nothing more.**
- **READ THE EXEMPTIONS BEFORE THE SETTING.** A protection with a bypass is only as strong as its bypass list. The branch ruleset is now *"For pull requests only."*
- **A FRESH SHA IS NOT A GROWING HISTORY.** After any merge you are told landed, verify **ancestry AND a content-path `git log`**. ⚠ **Squash gotcha:** `merge-base --is-ancestor` on a PR **head** reports *not-ancestor* for a squash-merged PR — **the content-path check is authoritative.**
- **AFTER ANY FORCE PUSH, AUDIT THE FILE LIST OF THE NEXT SQUASH MERGE** against what that PR claims to change. A squash diff is computed against the base at **merge** time, not the base the branch was built on. → `[FU-SQUASH-CARRIES-REBASED-BASE]`
- **A CI RUN ID IS BOUND TO A COMMIT, NOT A PR.** Re-derive from the current head; a run captured before a rebase verifies a tree that is not the one being merged, **and it looks like proof.**
- **NEVER RECONSTRUCT AN FU BODY FROM ITS ID.** If you hold only an id, record the id and mark the body not recovered. **A plausible-but-wrong FU is harder to detect than a missing one** — it gets cited.
- **CITE BY QUOTE OR SYMBOL, NEVER BY LINE NUMBER.** A line reference is a derived value nothing re-checks.
- **A CONTROLLER AMPLIFIES.** Pass a subagent's finding through **with its provenance intact** — *"the subagent reports X"* is not the claim *"X"*. When one is retracted, check whether the amplified version reached the repo, the state file, or a dispatched instruction.
- **A SUBAGENT THAT ENDS ITS TURN WHILE "WAITING" HAS ENDED THE LANE.** Block on the run, or return with `CI: IN FLIGHT, not read` and every other line filled in. **A report with one gap beats another cycle.**
- **RE-DERIVE TRUNK BEFORE EVERY DISPATCH *AND* BEFORE EVERY DECISION REQUEST.** The model file said "every dispatch"; that is insufficient as written — a controller asked the owner to approve work that had already landed. **A state file is only as fresh as its last re-derive.**
- ⚠ **`scope:guard --mode docs` for a handoff PR.** The bare form now auto-detects correctly since #571 (`mode=auto:docs, lanes=docs`) — run both; it is a free confirmation. **`scope:guard` runs BEFORE `git add`** (it reads the working tree); the `base...HEAD` matrices run **AFTER** committing.
- ⚠ **A green `check:mojibake` says almost nothing about a `handoff/` file.** Scan your own added lines with the scanner's own regex **extracted from source, not re-typed**, and **inject a sequence to prove it fires.** Report `ADDED_LINES=n MOJIBAKE_HITS=0 CONTROL_INJECTED_DETECTED=true`.
- ⚠ **DO NOT "TIDY" THE 8 MOJIBAKE SPECIMENS in `handoff/`, and do not re-enforce that tree.** They are quoted examples inside lessons about mojibake. **`[FU-MOJIBAKE-SPECIMEN-LINES]` is RESOLVED BY SCOPING**, and the code comment in `check-mojibake.cjs` says so.

---

## NEXT — 2026-07-29 (post-#557–#563). Read this block first.

**All three client-side routes to free premium are closed IN PRODUCTION** — verified by reading the deployed rules and a fresh student's document in the Firebase Console, not by reading trunk. The grader's blanket ban is now 32 targeted tests plus a constrained output schema; the boundary guard can finally see the whole repo.

### ★★ HARD GATE — `[FU-FOUNDING-FLAG-NOT-WIRED-TO-MONTHLY-INLINE]`. BLOCKS A BUSINESS ACTION.

**★ DO NOT SET `FOUNDING_OFFER_OPEN = false` UNTIL THIS LANE HAS LANDED.**

This is recorded here, and not only on the FU board, on the owner's ruling: it is the one
open item that can make the live product contradict its own published pricing, and it is
triggered by a **business** decision rather than by a code change — so it must be visible
to whoever makes that decision, not only to whoever reads the board.

Flipping `FOUNDING_OFFER_OPEN` to `false` does **not** repoint `MONTHLY_INLINE`, which is
hard-bound to the founding rate in `lazytopper/src/config/pricing.ts` (it is a template
literal over `PRICE_MONTHLY_FOUNDING_DISPLAY`, with no reference to the flag) and rendered by
`PracticeLimitGate` ("Unlock unlimited practice for …") and `MockViewGate` ("Unlock
unlimited mock tests for …"). The day the founding cohort is closed, those two gates keep
quoting the founding monthly price while the pricing page quotes the list price — the
product contradicting its own published packaging **at the moment of upgrade intent**,
which is the exact defect PR-G2a existed to fix.

**THE FIX:** `MONTHLY_INLINE` should **DERIVE** from `FOUNDING_OFFER_OPEN` rather than
being hard-bound. The two gates then read the correct value with **no change to their own
files** — they import nothing else from the module. It is still not a one-line change:
⚠ **the doc comment on `MONTHLY_INLINE` claims "this one line is the entire switch" and
that claim is false.** `pricing.guard.test.ts` pins the binding to the founding tier
(`expect(MONTHLY_INLINE).toBe(...PRICE_MONTHLY_FOUNDING_INR...)` and
`.not.toContain(String(PRICE_MONTHLY_LIST_INR))`), so the change reaches beyond
`pricing.ts` and must correct that comment too. *(Checked: neither gate has a test file of
its own, so `pricing.guard.test.ts` is the only pin.)* It is its own small lane, named
**MONTHLY-INLINE**.

Found by **AUTH-1 (#566)**, which correctly refused to widen its own scope. Harmless while
the offer is open; fires exactly once, at the worst moment. Sits alongside
`[FU-PRICING-FOUNDING-COHORT]` below — that one is the *closing mechanism*, this one is the
*consequence of closing*; neither substitutes for the other.

### ★★ THE LANE THAT ALMOST FELL THROUGH TWICE — TAKE IT FIRST

**`[FU-GUARD-1-A]` + `[FU-GUARD-1-B]` — ONE SMALL COMBINED LANE. Both HIGH. Both need `lazytopper/package.json`, which NO lane's allowlist covered — which is exactly how they slipped the first time.** They came back *inside* GUARD-1's report and went to the FU board rather than to this queue. They are named here so that cannot happen a second time.

- **`[FU-GUARD-1-A]` (High)** — `repo_boundary_acceptance.mjs` still enumerates with `cwd=lazytopper` and keeps a **stale private copy** of `classifyFile`. **It audits 1 of 13 top-level trees.** Fix: enumerate from the git root, import the real `classifyFile` instead of the drifted copy, and wire it into the matrix. *(Either bug alone shows red; the blind spot masked the stale copy, so it reported green on a policy it never fully evaluated.)*
- **`[FU-GUARD-1-B]` (High)** — `scope_guard_blindspot_acceptance.mjs` is **not wired into CI**.

★★ **GUARD-1's protections are REAL but UNENFORCED until this lands** — and that is an instance of GUARD-1's own doctrine: **a guard nothing runs is not a guard.** This is not speculation: grepping #560's 4,076-line CI log for `blindspot|repo_boundary|agent3_uiux|scopeGuard|scope:guard` returned **0 matches**. CI executed none of the five files that PR changed. It was merged on the local run, with eyes open, on the understanding that these two follow-ups close the gap.

**Recommended shape: one lane, both files plus the `package.json` wiring.** `[FU-GUARD-1-C]` (agent3's three rotted checks + the zero-passing ceiling, then wire green) can ride along or follow; `[FU-GUARD-1-D]` (frame collision — six paths classify correctly *by accident*) is latent and can wait.

### ★ ONE LIVE-VERIFY OWED
**D1 (#557)** — `hasPhoneLinked` against a **real phone-linked Firebase account**. EV-1's screenshots used a **seeded local session**, so the render path, copy and responsive layout are proven and the suppression path is not. No picture and no unit test can settle it. → `[FU-D1-PROVIDERIDS-UNPROVEN-LIVE]`.
*(C2's and SEC-2's live-verifies are DONE and closed.)*

### Owner-set order after that

1. **`[FU-VERIFY-UID-ON-AI-ENDPOINTS]` — the remaining half, and it is the honest limit of this wave.** All three client-side self-grant routes are closed, but **the API server checks rate limits, not plan.** A student with a valid Firebase token who calls the endpoints directly still reaches paid features regardless of tier. **After Wave 3, paid features are protected IN THE UI. That is a real improvement and it is NOT the claim "paid features are protected."** Say it that way in any status.
2. **`[FU-EFF-THINKING-BUDGET]` — now the TOP cost lever, and it OUTRANKS `responseSchema`** (owner re-ranking, on measured data). Thinking is **87.6% of vision output tokens and ~24.5 seconds per grade**, so it is both the largest cost lever **and** a latency fix. ⚠ **DO NOT set a budget from the current sample** — n=2 calls from one session is one paper, one student, one difficulty band. A week of real data, then **p90 PER MARKS-BAND**. Grading genuinely needs reasoning; the lever is to bound it, not remove it. ⚠ Counters are **per-process and reset on redeploy**, so a "week" only accrues if nothing ships — capture a reading before each merge.
3. **`[FU-C2-PARSE-MISS-NOT-COUNTED]` — a prerequisite, not a nice-to-have.** `retryCount` counts `attempts > 1` **inside one `callGemini`**; the grader's parse-miss retry is a **second invocation**, emitting two records each `attempts:1, retry:false`. **No before/after on parse misses can be honest until that metric exists.**
4. **`[FU-VITEST-CI-HEAP-CEILING]`** — still open, still the standing scaling item. The nine bank-importing suites, their per-file MBs and the 292MB peak are recorded on the FU board — **do not re-measure them.**
5. **`[FU-SEC1-USERS-COLLECTION-DENIED]`** — `users/{uid}` has **no rule at all**, so `ensureLearnerAccountMetadata` writes have **always been silently denied**, swallowed by a bare `catch {}`. Nothing has broken because nothing depended on it; that is exactly why it went unnoticed.
6. **`[FU-PRICING-FOUNDING-COHORT]`** — a published promise the product cannot enforce; nothing counts subscribers or closes the founding offer at 200. An open commitment, not a nice-to-have.
7. **★ NEW, and it undercuts a gate every lane relies on: `[FU-MOJIBAKE-GATE-CWD-BLIND-SPOT]`.** `check:mojibake` sets its repo root to `lazytopper/` and enumerates `git ls-files` from there, so it inspects **1,379 of the repo’s 1,712 tracked files and ZERO under `handoff/`** — and reports PASS. There is real mojibake in `handoff/CURRENT_STATE.md` today that it has been green over for months. **The same cwd blind spot #560 just fixed in `scope:guard`.** ⚠ **Until it is fixed, a green `check:mojibake` is not evidence about a `handoff/` file** — run the gate’s regex directly over your added lines, with a control.
8. **Small own-PR items:** `[FU-UX-FOCUS-ACCEPTANCE-HOME-FIXTURE]` (reads a file D2 deleted; zero impact today because nothing runs it), `[FU-ENTITLEMENT-GATE-MATCHES-STRING-LITERALS]`, `[FU-SEC1-DAILY-QUOTA-LOCALSTORAGE]`, `[FU-CI-COMMENT-STALE-MATRIX-COUNT]`, `[FU-ADMIN-GATE-DUPLICATED]`, `[FU-PREMIUMSINCE-UNREAD]`, `[FU-2.5-FLASH-DEPRECATION-UNVERIFIED]` (verify before that date drives any roadmap decision).
9. **A later dead-code sweep** — after D2, `callMentor` + `MENTOR_ENDPOINT` are fully orphaned. ⚠ `scripts/ops/llm_path_audit_acceptance.mjs` **is CI-gated** and requires `rg("generateMoreLikeThis|MENTOR_ENDPOINT") > 0`: the sweep may delete `MENTOR_ENDPOINT`, **but must not delete both.**

### ★★ STANDING DOCTRINE ADDED BY THIS WAVE — in force now

- **A guard's output must name its subject, not just its verdict.** Any check whose subject count or match count is **zero is a FAILURE, never a pass**. One line: *a check that cannot be shown to have looked, and to be capable of failing, is not coverage — it is the appearance of coverage, which is worse, because it stops anyone looking.*
- **Mutation-verify the SPEC, not only the code.** Three specs this wave proposed a fix that did nothing, and each was found by running the battery against the proposal.
- **A verification command needs its own control.** Run it against a case you *know* matches before trusting an empty result. An empty result from an unvalidated command is not evidence of absence — it is no evidence at all. (`node --test` prints the invocation and the result on **different lines**, so any filter demanding both on one line matches zero.)
- **A mutation that does not go red is first a claim about the MUTATION, not about the test.** An anchor that matches exactly once proves nothing about *which* near-duplicate it matched.
- **A deploy is not a merge.** A lane whose outcome depends on a deploy **closes on the DEPLOYED state**. `git pull`, **grep the local file** for the expected new content, deploy, confirm **`uploading rules`** and not `skipping upload`, then read it back in the **Firebase Console**.
- **A rollback artefact must be PROVEN to contain the old state.** Grep it for the thing you are about to add; if the pattern is present, you backed up the wrong version. Prefer `git show <prev-sha>:<path>` over the working tree.
- **Tightening a write rule breaks every over-sending writer, silently.** Enumerate every writer and check what each **actually sends**, not what it is supposed to send. A spread into a payload sends fields nobody listed.
- **A CI run id is bound to a COMMIT, not a PR.** Never carry one across a rebase or a trunk-merge.
- **Never reconstruct an FU body from its ID.** A plausible-but-wrong FU is harder to detect than a missing one — it gets cited.
- **Cite by quote or symbol, never by line number alone.** A line reference is a derived value nothing re-checks.
- **Write specs against the breakpoint, not against a width grid.**
- **A reference to Daily Mix / Daily Mission / Study Plan / Dashboard is evidence of DEADNESS, never of liveness.** (owner, standing)
- **A deadness analysis that enumerates only the fixtures you expected is not an enumeration.**
- **A number that agrees with itself is not a measurement.**
- **Relay evidence between lanes; never relay it as settled.**
- **The evidence lane must close BEFORE the merge, or it is an audit, not a gate.** *(open process question)*

### ★ GATE CHEAT-SHEET — changes this wave
- **`scope:guard` runs BEFORE `git add`** (it reads the working tree); the `base...HEAD` matrices run **AFTER** committing. Mirrors of each other.
- **`scope:guard` was rebuilt by #560.** It now enumerates from the git root and prints a `SCOPE_GUARD_SCOPE:` line naming root / anchor / inspected / untracked / `anchor_frame_would_miss`. **Report that line verbatim.** `firestore.rules` classifies as `[firestore]`. ⚠ **It FAILS under `--mode product` for a firestore file — use `--mode mixed`** for a product+firestore PR. It still returns `[unclassified]` for `handoff/` and `artifacts/**` (`[D41]`/`[D47]`) — verify those by hand and say so.
- **Both typechecks.** `tsc -p tsconfig.app.json --noEmit` **excludes test files**; CI runs a separate `pnpm --filter lazytopper run typecheck:test`.
- **Root guard matrix is 190 checks / 28 suites — read it from the run, never hardcode.**
- **A new rules gate exists:** `pnpm run test:firestore-rules` → `firebase emulators:exec --only firestore …`. It needs a JVM. There is **no Java on the owner's box**; both SEC lanes downloaded a **portable Temurin 21 JRE into the scratchpad** to run it for real.
- **`repo_boundary_policy.json` is TRACKED but sits under a gitignored directory** ⇒ plain `git add <path>` refuses it. Use `git add -u` (ignore rules do not apply to tracked paths) — `[FU-GITIGNORE-SHADOWS-TRACKED-POLICY]`.
- **A non-`node --test` acceptance script has no four-counter block** — its zero-skip proof is **structural**: count the `✓` lines and the final PASSED line.
- Full matrices + vitest are **CI-only** (RAM). A green tick is not evidence — **quote the invocation and `# skipped 0`.**

### ★ Controller / subagent process facts
- **The harness blocks subagent writes to `C:\Users\Chetan\OneDrive\Desktop\diff\`.** Dispatch files must send full reports to the **subagent's scratchpad** and return the absolute path — otherwise the return message is the only copy, which is what happened to **every** lane this wave.
- **Subagents stopping before commit makes build-parallelism free; only the MERGE order needs sequencing** (branch protection forces each merge to update and re-run the next branch). `lane-overlap` keys on genuine file collision, not on a shared tree.
- **Two open PRs on one manifest is the exact collision the controller role exists to prevent.**

### ★ Read before touching `AuthContext` — the hazard map is in `CURRENT_STATE.md`
Twenty test files mock it; one asserts the context key set by **exact equality** and so fails on **addition**, not omission; three mount the real provider with `firebase/auth` mocked.

---

## (superseded) NEXT — 2026-07-28 (post-#546–#552).

**The cost-exposure tier is now CLOSED on the server side, and the instrument that measures it is finally readable.** #546 shut the open front door, #547 restored a grader protection that had never actually been in force, #549 gave the token telemetry a reader, and #552 fixed a launch blocker that had every signed-in student rate-limited as an anonymous stranger at 3 calls/day.

### ★ BEFORE ANY NEW LANE — four live-verifies are OWED to the owner
No gate can see any of these.
1. **A1 (#546)** — a graded round-trip on the Vercel preview **AND** `lazytopper.com` **AND** `lazytopper.in`; confirm `CORS_ALLOWED_ORIGINS` literally holds all five origins. A missing value loses response bodies on that domain while the server still returns 200.
2. **A3 + B4 (#549 + #552) — ONE curl settles both.**
   `curl -H "Authorization: Bearer <admin-id-token>" https://lazytopper.com/api/admin/token-telemetry`
   Confirm `rateLimit.byClass` shows the call under its **real** class and `anonKey.client` does **not** increment for a signed-in user. If `anonKey.loopback` is non-zero, `x-forwarded-for` is not surviving the Vercel→Railway hops and signed-out visitors are sharing one bucket.
3. **B3 (#551)** — one real phone sign-up from `/sign-up`, plus a `/login` phone attempt in the SAME session (no reCAPTCHA throw across the navigation).
4. **B2/B3 (#550/#551)** — a real email sign-up: the typed name must appear in the shell IMMEDIATELY, with no reload.

### Owner-set order after that

1. **★ WAVE 3 — SERVER LANE (named next, Agent A).** Three items, all server-side:
   - **`[FU-VERIFY-UID-ON-AI-ENDPOINTS]`** — the cheap half is done. #552 now sends `Authorization: Bearer` alongside the uid string at every paid call site, so `resolveCaller` can derive the uid from the **verified token** with no further client change. Until it does, the uid is spoofable. **Take this first.**
   - **`[FU-EFF-RESPONSE-SCHEMA -- CLOSED 2026-08-05: IT SHIPPED IN #559/PR-C2 AND WAS NEVER NEEDED. DO NOT RE-SCOPE. See OPEN_QUESTIONS_AND_FOLLOWUPS.md]`** — Gemini `responseSchema` / constrained decoding. Read `handoff/LazyTopper_Cost_Pricing_Analysis_v1_1.md` first; it is the only place the ranked levers exist.
   - **Server-side quota counters** — the entitlement half the client gates currently carry alone.
   **★ Do this lane with the telemetry read-out in hand**, not before: #549 exists precisely so these decisions stop being modelled from estimates.

2. **`[FU-VITEST-CI-HEAP-CEILING]` — the TOP item once Wave 3 closes (owner ruling, 2026-07-27).** It STAYS OPEN and it is prominent for a reason: today's `maxWorkers:2 + 2048 + timeout-minutes:20` is a **runway extension, not a fix**, and the bank grows with every content lane while phase 2 adds state boards and Class 12. The nine bank-importing suites, their per-file MBs and the 292MB peak are all recorded in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` — **do not re-measure them.** Mocking or lazy-loading the bank in those nine buys back 4-worker parallelism AND ~2-minute gates, and it pays for itself every cycle.

3. **`[FU-PRICING-FOUNDING-COHORT]` — a published promise the product cannot enforce.** Nothing counts subscribers or closes the founding offer at 200; it is manual today. This is an **open commitment**, not a nice-to-have.

4. **Small, own-PR items** (each deliberately kept out of this docs PR): `[FU-ADMIN-GATE-DUPLICATED]`, `[FU-CI-COMMENT-STALE-MATRIX-COUNT]`, `[D47]` (the `artifacts/**` scope:guard lane), `[FU-DBSYNC-COMMENT-MISATTRIBUTED]`, `[FU-LOGIN-STALE-RECAPTCHA-COMMENTS]`.

### ★ Read these before touching `AuthContext` — the hazard map is in `CURRENT_STATE.md`
Twenty test files mock it; one asserts the context key set by **exact equality** and so fails on **addition**, not omission; three mount the real provider with `firebase/auth` mocked. Adding a member can turn red a file you never opened.

### ★ Two corrected doctrine rules now in force
- **`typecheck:test` is a SEPARATE gate.** `tsc -p tsconfig.app.json` EXCLUDES test files; both configs belong in every agent's local set.
- **"Matrices are CI-only" is no longer absolute.** When a change adds a NEW IMPORT EDGE into `lazytopper/src/`, run the one root-matrix suite covering the touched area locally first — an import graph is not visible in a diff.

---

## (superseded) NEXT — 2026-07-26 (post-#538–#540).

**The code-side launch-blocker tier is EMPTY.** #538 closed the last one — a student who forgets their password can now recover their account. Lane G (#537) capped the endpoints; Lane H published the price and instrumented the spend.

**★ Read `handoff/LazyTopper_Cost_Pricing_Analysis_v1_1.md` before touching anything in the efficiency tier.** It is committed with this update and is the only place the per-call cost model, the ranked levers and the margin table exist. Two of its v1.1 corrections reverse v1.0 conclusions, and one of them (`mentorResponseBuilder` is an orphan) invalidates part of an FU's stated justification — see the correction note on `[FU-EFF-RESPONSE-SCHEMA -- CLOSED 2026-08-05: IT SHIPPED IN #559/PR-C2 AND WAS NEVER NEEDED. DO NOT RE-SCOPE. See OPEN_QUESTIONS_AND_FOLLOWUPS.md]`.

Owner-set order:

1. **`[FU-TELEMETRY-NO-READ-PATH]`** — ★ **the named next lane, APPROVED, and it is a COMBINED PR.** #540 measures token and thinking usage per call class but **nothing serves `snapshot()` or `getTokenTelemetry()`**. Until a read endpoint exists, the instrument records into a void, and **every** thinking-budget and final-pricing decision is blocked behind it — including whether ₹599 can become ₹499.
   **Owner-approved shape:** combine it with Lane G's `[FU-ANON-BUCKET-XFF-DEPENDENT]` shape diagnostic as **one `index.cjs` PR**. Both lanes reached the "telemetry read path goes first" conclusion independently, and both need the same frozen file, so they must not be two PRs racing for it. `index.cjs` is Lane G's territory — sequence under whoever owns that file, not in parallel.
2. **`[FU-EFF-QUICK-PRACTICE-BATCH]`** — biggest single saving (69% off the largest line, 31% of daily spend) **and** a product win: the tutor receives one graded answersheet instead of five disconnected checks. Flow is owner-locked. Requires a FORBIDDEN-list amendment for `SolutionChecker.tsx` and `ResultsScorecard.tsx` — owner authorised; **replace the ban with targeted tests per the #519 precedent, do not simply delete entries.**
3. **`[FU-FORBIDDEN-PATH-PREFIX-BUG]`** — ★★ **BLOCKS (4), and it is a one-line micro-PR.** Both FORBIDDEN arrays list `'server/routes/checkSolution.cjs'` without the `lazytopper/` prefix, while the check is exact array membership against repo-relative paths — so **the grader, the file named directly as untouchable, is protected by an entry that can never fire.** Verified independently by Lane H; the same file at `check_improve_convergence_acceptance.mjs:528` carries a correctly-prefixed sibling entry, which is both the proof and the fix's shape. Its own micro-PR, one line plus a test asserting the entry matches a real path. **Do not fold it into another change.** Lane G, after CORS.
4. **`[FU-EFF-RESPONSE-SCHEMA -- CLOSED 2026-08-05: IT SHIPPED IN #559/PR-C2 AND WAS NEVER NEEDED. DO NOT RE-SCOPE. See OPEN_QUESTIONS_AND_FOLLOWUPS.md]`** — cost *and* the grading-consistency FUs together. Highest quality-per-rupee item on the board: constrained decoding means one output shape every time, so MI stops being built on noise. Touches FORBIDDEN `checkSolution.cjs` — ★ **which is exactly why (3) must land first.** Taking the deliberate FORBIDDEN amendment while the guard cannot match means lifting a protection that was never in force, and the PR then ships whatever it did to the grader while everyone believes the removal was reviewed. A false sense of review is worse than none.
5. **`[FU-HOME-FABRICATED-SOCIAL-PROOF]`** — ★ **should precede public launch.** `Home.tsx` publishes `aggregateRating 4.8 / reviewCount 2340` as JSON-LD plus "12,800+ students" in prose. Direct §5 doctrine violation, and Google's structured-data policy prohibits fabricated review markup — the penalty is manual action against the site. Inert only while the page stays unrouted, exactly as the ₹149 price was inert right up until it wasn't.
6. **`[FU-EFF-THINKING-BUDGET]`** — **after** a week of real data from (1). Set budgets at p90 of observed `thoughtsTokenCount` per class, never by guess. Grader first; tutor deliberately excluded (`[FU-EFF-TUTOR-COST-ENVELOPE]`).

**Auth cluster — sequential under ONE agent, never parallel** (`[FU-AUTH-CLUSTER-SEQUENCING]`): H-3 is done; remaining order is name-on-signup (one-way door) → phone-on-signup → Lane F. `[FU-SIGNIN-DISABLED-ACCOUNT-ENUMERATION]` belongs in this cluster and is the cheapest item in it — the fix pattern already exists in the same file.

Also queued: `[FU-AUTH-CUSTOM-EMAIL-DOMAIN]` (post-launch; two DNS blockers documented, do **not** improvise at the registrar), `[FU-OPS-GATES-RED-ON-TRUNK]` (two guards red on clean trunk, neither in `test:matrix:all`), `[FU-CI-DOC-UNDERSTATES-GATES]`, `[FU-JSONLD-OFFER-SHAPE]`, `[FU-WORKSHEET-MI-TEST-TIMEOUT]`.

### ★★ MACHINE CONSTRAINT — READ BEFORE DISPATCHING PARALLEL AGENTS
The owner's machine has **7.8GB RAM**. Two agents running `test:matrix:all` concurrently exhausted physical memory and **OOM-killed the editor, losing two agent sessions mid-lane**. File-disjointness protects the repo; it does nothing for RAM.

**ONE agent runs a test suite at a time.** Full matrices, full `vitest run`, the convergence/overlay gates and every `base...HEAD` gate run **in CI only**. Locally: `scope:guard` pre-commit (it reads the working tree, so it is local-or-nowhere), `tsc`, `check:mojibake`, and the agent's **own scoped suite**. Any local vitest run uses `--poolOptions.threads.maxThreads=2`.

**The corollary is a new blind spot:** you no longer watch those suites run, and a suite that is present, wired and **skipped** reports green. For every suite relied on, quote from the CI log the invocation line *and* the result line — for `node --test` that is `# pass N  # fail 0  # skipped 0  # todo 0`. The skipped and todo counts are the ones that matter. Match the run's `headSha` to the PR's `headRefOid` before trusting any log.

### ★ Live-verify still owed
**#540** — additive and provably unable to change request behaviour, but it sits on the live path of *every* Gemini call; one real production call confirms the counters populate. **#539** — confirm ₹599 renders on `/practice` and the mock gates in production, not just under a forced-limit harness.

---

## (superseded) NEXT — 2026-07-25 (post-#531–#535).

**The code-side launch-blocker tier as previously scoped is now EMPTY** (#531–#535 closed it). It is replaced at the top by a **cost-exposure tier** the wave surfaced — the AI endpoints are ungated and unmetered. Owner-set order:

1. **Billing cap + budget alert on the Google Cloud / Gemini project** — **owner-run, no code, ~10 min. HIGHEST PRIORITY.** Given `[FU-NO-SERVER-ENTITLEMENT]` and `[FU-CHECKIMPROVE-UNGATED]`, this is the only control that bounds worst-case cost, independent of every entitlement question below.
2. **`[FU-CHECKIMPROVE-UNGATED]`** — awaiting owner's **RequirePremium vs RequireAuth** ruling (evidence is four-layer, already verified against `7185c5f`; do not re-derive as a condition of acting). `/check-improve` lets a **signed-out** visitor trigger Gemini vision grading from the main nav.
3. **`[FU-NO-RATE-LIMIT-AI-ENDPOINTS]`** — dispatch **with (2) as one lane**; the per-uid cap is the control that bounds exposure regardless of entitlement correctness.
4. **`[FU-SIGNUP-NO-NAME]`** — small, **one-way door** (pre-fix accounts can't be backfilled without re-asking); its own PR, separate from any styling work.

Also queued (not top tier): `[FU-SUBSCRIPTION-CLIENT-WRITABLE]` (firestore.rules — sacred-file, its own reviewed PR, absolute blocker before payments), `[FU-WORKSHEET-UNGATED]` (server-side per-day cap), `[FU-DOCTRINE-DRIFT-CLAUDE-MD]` (bring code to doctrine or amend doctrine — a deliberate reviewed change), `[FU-HPQ-EVIDENCE-YEARS-UNVERIFIED]` (owner ruling), `[FU-SAFEPATH-DUPLICATION]` (consolidate the 3 copies — now unblocked, Lane C merged).

### ★★ LAUNCH CONTEXT — the QA gate is being consciously compressed
Owner is targeting **public launch this weekend**. The plan of record had been a **~50 real-student QA pass first**; that gate is being compressed. Record this as a deliberate owner call, not an oversight: **every genuine bug in this project's history was found by owner live-use of the deployed product, not by a gate.** The billing cap (step 1) is what makes compressing the QA gate survivable.

---

## (superseded) NEXT — 2026-07-22 (post-#528).

**The Home spec is COMPLETE end-to-end.** PR-B was its last unbuilt half and it has shipped. **`[FU-HUB-DROPDOWN-ZINDEX]` is RESOLVED** — enumerated every `backdrop-filter` in `src/` and no other surface has a trapped dropdown, so it closes rather than defers.

### ★★ IF YOU TOUCH A Z-INDEX IN THE SHELL, READ THIS FIRST
**The ceiling is `.command-palette-backdrop` at 50 — NOT the 9998–10000 full-screen band.** The palette (`styles.css:6494`) is mounted at `App.tsx:821` as a **sibling of the shell**, and it is opened by the header's **own search box**. Deriving from the 9998 band alone yields ~1100 and ships a regression. The header sits at **35**: floor **>30** (`Worksheets.tsx:484`, the app-wide page-content max), ceiling **<50**, band 31–49 empty. **A mutation test pinned at 1100 exists to catch exactly that.** Two people derived this wrong before it was measured — the FU itself had recorded `55`, which is above the palette.

### ★★ AND THE TWO INVARIANTS ARE DIFFERENT ON EACH BREAKPOINT
Mobile: **"no trap ancestor"** (pinned by PR-A2's test at `MobileHome.test.tsx:483`). Desktop: **"the trap must OUTRANK page content"**, because the header's blur is intended design and cannot be removed. Same symptom, opposite remedies. Anyone who reads this as "we fixed the z-index" will mis-fix the next instance.

### The immediate candidates
1. **The MASTERY lane** — audit delivered, unblocked since the tutor lane closed. ⚠ The unwire is a **CONSTANT-FOLD, never a clause deletion** (`weakAreaAggregator:154/:158` must stay literals or the `>5` gate starts filtering and the live weak-area set changes). **This is now the natural next lane.**
2. **`[FU-BANK-GARBLED-EXPANDED-SCOPE]`** — ~61 rows remain of the 89-row class. Reuse the proven coordinate-aware method; do not re-derive it.
3. **`[FU-EVIDENCE-BASE-CLAIM-INCONSISTENT]`** (from #521, inverted) — ten years is owner-authoritative, so fix the two contradicting surfaces. ⚠ `Welcome.tsx` is a globally forbidden file; that lane needs explicit scoping.
4. **`[FU-HOME-MEMORY-STRIP-VS-MI]`** — a product call for the owner after living with the redesign, not an engineering task.

### ⚠ Still NOT worth a lane
- **`[FU-TRUNK-FLAKY-SUITES]`** — now proved rather than argued: **the same tree** had `WorksheetGenerator.mi` fail pre-commit and pass post-commit, and linux CI ran **849/849**. Local-dev cost, not a CI risk.
- **`[FU-MOBILE-MI-REAL-DATA]` on bundle grounds** — the bundle argument is **VOID**. Product decision only.
- **`[FU-STALE-WORKTREE-PRUNE]`** — owner-run, logged for visibility.

---

## PREVIOUS NEXT — post-#520 + #522 (the Home redesign arc), retained for context

**The Home redesign lane is CLOSED for PR-A and PR-A2.** One piece of it remains, and it is now unblocked — see below.

### ★ THE OBVIOUS NEXT STEP: PR-B — the DesktopShell rail Tutor entry
This was the *only* blocked half of the original Home spec (§7), and **the block is gone**:
- **#519 lifted the `DesktopShell.tsx` blanket ban** from the ops FORBIDDEN list, which was the stated blocker.
- **The picker was built for exactly this.** `TutorPickerModal` + `useTutorPicker` live in `homeDestinations.tsx` and are **firebase-free by construction** — auth arrives as a **prop**, the module never calls `useAuth`, and its transitive graph (`navigation`, `topics`, `tutorPath`) pulls no data layer. The shell can import it as-is.
- ⚠ **Do not add a data-layer import to `homeDestinations.tsx`** or PR-B stops being possible.
- ⚠ `DesktopShell` is still a **globally forbidden file** under CLAUDE.md §4 — the lane needs explicit scoping in its brief even though the ops gate no longer blocks it.
- The `[FU-HUB-DROPDOWN-ZINDEX]` work could reasonably ride the same lane, as the original spec suggested.

### ★★ THREE DOCTRINES THIS ARC ESTABLISHED — carry them into every lane
1. **"Real data only" forbids fabricated stats presented as a student's OWN — NOT a clearly-labelled sample.** #520 deleted the signed-out SAMPLE MI panel from a **conversion surface** by over-reading spec §4; the owner recorded that the spec conflated the two and that he confirmed the removal as "no regression" when it was one. **The label is what makes a sample honest — so make it structural, not textual** (badge and figures in one containment-asserted block). Anti-fabrication stays absolute; a demonstration is not a fabrication.
2. **A doc comment is a CLAIM, not a fact — and it is more dangerous than a grep hit, because it reads like documentation.** `MobileHome`'s "stays firebase-free" comment was **false when written**, survived months, and was cited as evidence by two people. Only walking the **real import graph** disproved it.
3. **A token that is DEFINED but never CONSUMED is invisible to every gate we run.** `HOME_ACCENTS.spine` was defined in #520 and never painted (the `::before` had no `background`). tsc sees a used export; the linter sees a valid rule; the matrices see no behaviour change; the tests asserted the value existed, not that anything painted it. **Only rendering the surface and measuring the computed style catches it** — `getComputedStyle(el, "::before")`. Add that measurement whenever a change is *visual by definition*.

### ⚠ FIVE CONSECUTIVE LANES have now had a load-bearing brief premise fail on re-derivation
#515 (error count), #516 ("LIVE in PracticePage"), the legacy-retirement audit (four wrong premises), #521 (a bug hallucinated from its own prototype), and this arc (**three**: "the inventory is already shared" — false for mobile; "preserve MobileShell's header/avatar" — there is no shell or avatar on `/browse`; "copy `margin: 0 -16px`" — the rule is *bleed equals container padding*, 14px here).

**This is no longer a run of bad luck; it is the base rate.** Re-derive every load-bearing premise in a brief before building on it, and report the ones that fail — three of the four corrections above came back as owner-confirmed spec errors.

### The immediate candidates
1. **PR-B (above)** — small, unblocked, and finishes the Home spec.
2. **The MASTERY lane** — audit delivered, unblocked since the tutor lane closed. ⚠ The unwire is a **CONSTANT-FOLD, never a clause deletion** (`weakAreaAggregator:154/:158` must stay literals or the `>5` gate starts filtering and the live weak-area set changes).
3. **`[FU-BANK-GARBLED-EXPANDED-SCOPE]`** — ~61 rows remain of the 89-row class. Reuse the proven coordinate-aware method; do not re-derive it.
4. **`[FU-EVIDENCE-BASE-CLAIM-INCONSISTENT]`** (from #521, inverted) — ten years is owner-authoritative, so fix the two contradicting surfaces. ⚠ `Welcome.tsx` is a globally forbidden file; that lane needs explicit scoping.
5. **`[FU-HOME-MEMORY-STRIP-VS-MI]`** — a product call for the owner after living with the redesign, not an engineering task.

### ⚠ THREE things NOT to spend a lane on
- **`[FU-TRUNK-FLAKY-SUITES]`** — the flaky suites are **GREEN on linux CI** (both #520 and #522 ran 62 files / 814 and 826 tests, all passing). They fail only locally on Windows, the failing set shifts run to run, and all pass in isolation. **A local-dev cost, not a CI-reliability risk.** The earlier "these will redden unrelated PRs at random" framing was overstated and is corrected in the FU. The transferable habit: **stash to clean trunk and re-run before attributing a red to your own branch.**
- **`[FU-MOBILE-MI-REAL-DATA]` on bundle grounds** — the bundle argument is **VOID** (`mistakeLogService` is already on mobile Home's graph via `AuthContext`). If it is picked up, it is a **product** decision with no technical cost. Do not re-cite the bundle rationale.
- **Re-opening the Home card geometry** — radius/padding/carousel placement are byte-identical to `c8dab29` and pinned by a test. #522 changed **colour only**, and the owner re-verified that independently.

---

## PREVIOUS NEXT — post-#521 (Exam Trends), retained for context


**The Exam Trends uplift lane is CLOSED.** Presentation-only; the owner-signed tier data is byte-frozen and proven so twice over. **Do not re-open it, and above all do not "improve" the band data.**

### ★★ TWO METHOD RULES THIS LANE ESTABLISHED — carry them into every lane
1. **A guard over LOCKED data must compare the render against an INDEPENDENT copy of the truth, captured before the change.** Asserting the render against the same constant the component reads (`expect(rendered).toEqual(deriveExpected(BAND_BY_SLUG))`) is a **tautology**: re-tier the map and both sides move together, so the guard passes through the exact edit it exists to prevent. The working pattern: render the **pre-change** build through a throwaway harness, freeze its output into the test, delete the harness. Golden here: Maths 5/5/3, Science 6/5/2. Belt and braces, hash the frozen region.
2. **A spec sentence of the form "the current implementation does X" is a CLAIM ABOUT CODE, not an instruction — open the file.** #521's spec described a mispositioned popover as a product bug; the shipped page had **no popover at all** (an inline expansion row). The spec author had hallucinated the bug from his own prototype. **Four consecutive lanes** have now had a load-bearing brief premise fail on re-derivation (#515 error count, #516 "LIVE in PracticePage", the legacy-retirement audit, #521).

### ★★ AND A DOCTRINE: silence in a spec is not authorisation to delete rendered content
#521's first cut dropped `topic.blurb` because the prototype and the spec's row enumeration both omitted it. **An omission from a list is not a removal instruction.** A restyle is precisely where real content goes missing quietly — so if a redesign leaves something out, flag it rather than ship it, and when it is restored, **pin it with a test** instead of relying on the next reader to notice.

### ⚠ If you verify Exam Trends acceptance §9.4, read this first
*"The `⋯` popover never overlaps the next card"* is a **NEW-BEHAVIOUR check, NOT an A/B against trunk.** Before #521 the menu was an inline expansion row, so at trunk it could not overlap anything. Comparing against trunk compares two different mechanisms and will wrongly suggest the bug was never real.

### The immediate candidates (unchanged by #521 — it closed no other lane's blocker)
1. **The MASTERY lane** — audit delivered, unblocked since the tutor lane closed, still the natural successor. ⚠ The unwire is a **CONSTANT-FOLD, never a clause deletion** (`weakAreaAggregator:154/:158` must stay literals or the `>5` gate starts filtering and the live weak-area set changes).
2. **`[FU-BANK-GARBLED-EXPANDED-SCOPE]`** — ~61 rows remain of the 89-row class. Reuse the proven coordinate-aware method; do not re-derive it.
3. **`[FU-APP-TSX-FROZEN-RESIDUE]` + `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]`** — merge into ONE "narrow the freeze and sweep the residue" item; three lanes strong.
4. **`[FU-EVIDENCE-BASE-CLAIM-INCONSISTENT]` (NEW, inverted)** — small and self-contained: ten years is owner-authoritative, so fix the two surfaces that contradict it, `Welcome.tsx:1867` *"Last 5 years pattern"* (**live marketing copy**) and `class10ContentConfig.ts:156` *"last 3–5 years of PYQs"*. `Home.tsx` already says 10. ⚠ `Welcome.tsx` is a **globally forbidden file** — that lane needs explicit scoping.

### ⚠ Two things NOT to spend a lane on
- **`[FU-STALE-WORKTREE-PRUNE]`** — committing prints ~46 `failed to delete .git/worktrees/<name>: Permission denied` lines. That is `git gc` auto-pack tripping over ~50 stale worktree entries whose directories are gone or Windows-locked. **Pre-existing, inert, cosmetic; commits succeed (check exit code + `git log`, not the noise). Owner-run housekeeping — do not act on it.**
- **The local vitest flakes** — 4+ suite files, an **open-ended** set that varies run to run. They **all pass in isolation** and are **green on the linux runner** (#521's CI: 63 files / 826 tests, zero failures). This is a **Windows local-dev cost, NOT a CI-reliability risk.** Diagnose only if CI itself goes red; isolation runs are the reliable local signal.

**Still open:** `[FU-SIGNUP-UNSAFE-REDIRECT]`, `[FU-OPS-SCRIPTS-PATH-COUPLING]`, `[FU-PRACTICEINSIGHTS-STALE-COMMENT]`, `[FU-HPQ-PREDICTED-MOCK]`, `[FU-QP-WRITTEN-BINARY-CHECK]`, `[FU-MOJIBAKE-GATE-MISSES-PUA]`, `[FU-TSCONFIG-TEST-2FILE-HOLE]`.

**Handoff bookkeeping:** #519, **#520 (PR-A Home)** and **#522 (PR-A2 Home fixes)** merged without handoff entries — **the Home lane's combined handoff covers #520 + #522.** This block does not speak for that lane.

---

## (superseded) earlier NEXT blocks
# Updated: 2026-07-21 (post-**#516 — THE TUTOR RETIREMENT IS COMPLETE.** Trunk `a86feda`. Owner byte-reviewed the full deletion set + merged. 62 files, +34/−15,239. `[FU-TUTOR-LEGACY-RETIRE]` CLOSED end-to-end.)

## NEXT — 2026-07-21 (post-#516). Read this block first.

**The tutor retirement lane is CLOSED.** #512 shipped the behaviour (old "Teach me" retired, onboarding→home, referral relocated); #516 deleted the dead code — the old-tutor cluster, the unreachable `MentorSolveDrawer`, `/api/mentor`, and the persona/test-bot cluster. **Do not re-open either half.**

### ★★ CORRECTION carried from the previous handoff
This file previously said **"KEEP `/api/mentor` + `types/mentor.ts` + `MentorSolveDrawer` (LIVE in PracticePage)"**. `/api/mentor` + `MentorSolveDrawer` — **BOTH DELETED by #516. The "LIVE in PracticePage" claim recorded here was FALSE**: the drawer was MOUNTED but unreachable (its only trigger prop arrived as an unused `_onOpenMentorBoard`), and `/api/mentor` had no product caller left once the old tutor died. **`types/mentor.ts` DOES survive** — but for a completely different reason than recorded: it is a shared type module feeding `aiClient` (33 importers) and the live grading stack, not an `/api/mentor` dependency.

### ★★ The lesson worth carrying into the mastery lane (which is next)
**Mount is not liveness. Import is not liveness. Only a TRIGGER is liveness.** A prop threaded three levels deep into an unused `_`-prefixed binding looked live at every level except the last. The mastery lane has exactly this shape — reads that *look* wired but may be unreachable — so trace each one to its trigger before assuming it must be preserved. Its audit already flags one such case (`guidedJourneyService`'s read is unreachable — `PracticePage` imports only `recordDetour`, a sibling-function trap).

**And: deleting a file is never just deleting a file.** Grep for who *invokes* it (spawns, npm scripts, runners), not only who *imports* it. #516 hit this twice — eight scripts spawning five deleted suites, and a browser-journey runner importing a deleted journey.

### The immediate candidates
1. **The MASTERY lane** — its audit is already delivered (`topicHubMastery` unwiring). **Owner has been holding this decision; it is now unblocked by the tutor lane closing.** ⚠ Its audit warns the unwire is a **CONSTANT-FOLD, never a clause deletion** — `weakAreaAggregator:154/:158` must stay as literals or the `>5` gate starts filtering and the live weak-area set changes. `[FU-MASTERY-WRITE-ORPHAN]` (the old tutor was the last live writer) is now real but harmless — readers already tolerate empty.
2. **`[FU-BANK-GARBLED-ANSWER-CLASS]`** — the question-side twin of the bank lane.
3. **`[FU-APP-TSX-FROZEN-RESIDUE]` + `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]`** — **three** lanes have now left residue behind the same over-broad `App.tsx` freeze (MockBuilder, onboarding, and the tutor cluster's comments). Merge them into ONE "narrow the freeze and sweep the residue" item.

**Still open:** `[FU-SIGNUP-UNSAFE-REDIRECT]`, `[FU-OPS-SCRIPTS-PATH-COUPLING]` (the general hardening pass — #516 cleared only the tutor-adjacent ones), `[FU-PRACTICE-CONTROLS-REFRESH-STALE]`, `[FU-PRACTICEINSIGHTS-STALE-COMMENT]`, `[FU-HPQ-PREDICTED-MOCK]`, `[FU-QP-WRITTEN-BINARY-CHECK]`.

**Residue left deliberately by #516:** `backlog_1_19` keeps an unused `extractMentorStructured` helper (dead but harmless — `.mjs` has no `noUnusedLocals`); an `rg` search pattern in `export_repo_details.ps1` now matches nothing and degrades to an honest empty section; and stale prose in `NoteModal`/`NcertPageModal`/`PracticePage` still cites `ConceptTeachDrawer` as a design reference. All flagged at review, none functional.

---

## (superseded) earlier NEXT blocks
# Updated: 2026-07-21 (post-**#515 - WAVE-3: TESTS ARE TYPECHECKED · 26 GARBLED BANK ROWS RECOVERED · "REFRESH SET" ACTUALLY REFRESHES.** Trunk `a40fa75`. Owner byte-reviewed the pushed diff + merged. ONE PR, three file-disjoint lanes, 17 files, zero forbidden; CI + lane-overlap green. **The tutor PR-2 lane below is UNAFFECTED and remains the immediate next task.**)

## NEXT - 2026-07-21 (post-#515). Read this block first.

### ★ WAVE-3 IS CLOSED — what it leaves behind

`[FU-TSCONFIG-EXCLUDES-TESTS]`, `[FU-PRACTICE-CONTROLS-REFRESH-STALE]` and `[FU-BANK-GARBLED-ANSWER-CLASS]` (26-row subset) are **RESOLVED**. The ~7 stale `[FU-CI-GATE-VITEST]` entries are **tombstone-closed** (resolved by #509 — **do not re-open them**; #515's CI run confirms 61 files / 792 tests).

**Queued out of Wave-3, in priority order:**
1. **The 26 recovered bank rows go to STUDENT-QA** — owner's ruling that student-QA is the final content gate on question quality.
2. **`[FU-BANK-GARBLED-EXPANDED-SCOPE]`** — ~61 rows remain of an **89-row** damage class (the briefed "~15" was an order of magnitude low). **Reuse the proven method, do not re-derive it:** coordinate-aware **pymupdf** (`pdfplumber` BANNED — it caused this class), marking schemes at `cbse-papers/gdrive/PYQs/MS/final MS/<year>/MS/` (**not** `PYQ/X question papers/`, which holds question papers and is image-only for 2025/26), per-row paper+page citation, **never guess a distractor or stem**, unrecoverable → WITHHELD. Report the list **before** authoring.
3. **`[FU-MOJIBAKE-GATE-MISSES-PUA]`** — the gate that should have caught all 89 rows is blind to Private-Use-Area codepoints. Small, and it stops this class recurring. **Mutation-test the extension** (Wave-3's own PUA checker was silently vacuous on v1).
4. **`[FU-TSCONFIG-TEST-2FILE-HOLE]`** — two suites still `exclude`d from the new typecheck project; the one-line fix lives inside those test files.

> **★★ CARRY THIS INTO ANY MULTI-LANE PR: lane-green ×N is NOT PR-green.** All three Wave-3 lanes were green and inside their allowlists, and the PR would still have merged with a red local bar. **Run an ASSEMBLY gate pass yourself**, because two failures are structurally invisible to a subagent:
> - **`scope:guard` classifies the WHOLE working tree** — meaningful only once lanes are assembled, and it is **LOCAL-only, not in CI**. It failed on `[unclassified] tsconfig.test.json` because `repo_boundary_policy.json` enumerates tsconfigs **by exact name**; **any NEW tsconfig will hit this again.**
> - **`base...HEAD` guards are VACUOUS pre-commit** — #488, #496, and now #515. Re-run them **after** committing.
> - **They are MIRRORS:** `scope:guard`'s meaningful run is **PRE**-commit; the matrices' is **POST**-commit. Ask what range a gate inspects before trusting its green.
> - **★ A `git add` that warns can kill a chained commit.** Root `.gitignore:49` ignores `lazytopper/docs/project_memory/`, so staging `repo_boundary_policy.json` exits non-zero and short-circuits `&&`. The file **is** tracked (`c7d742f` restored it because untracking it once **disarmed scope:guard**). Verify `git log --oneline -1`.

**Live-verify owed (non-blocking):** one owner tap of **"Refresh set"** and **Alt+R** in Quick Practice. L1 (config/CI) and L2 (bank content) owe none.

---

## The immediate next task (unchanged by #515)

### ★ THE IMMEDIATE NEXT TASK: PR-2 — DELETIONS + THE OPS-SCRIPT SWEEP

**PR-1 (`#512`) shipped the behaviour; PR-2 ships the dead code.** The split was an owner ruling after the audit's fallout estimate proved an order of magnitude low (2 scripts claimed → **16 hard-`readText`**, ~27 referencing). Behaviour-first / deletions-second, the #505 MockBuilder pattern.

**Precondition — RE-CONFIRMED on trunk `e19b2d1`:** the old-tutor cluster is now **self-referential dead code**. `ConceptTeachDrawer`'s only importer is `pages/TopicHub.tsx`, which itself has **zero importers and zero routes** (the `App.tsx:46` hit is a comment). The live `ConceptSpine` no longer imports it. tsc-clean, and **no ops script is broken yet** because nothing has been deleted.

**PR-2 scope:**
1. **Delete the dead cluster** — `ConceptTeachDrawer`, `TeachFlow`, `TutorDrawerV2`, `MentorPanel`, `TutorMessageRenderer`, `tutorStructuredExtract`, **plus `pages/TopicHub.tsx`** (forced by its `ConceptTeachDrawer` import — not elective).
2. **The ~27 ops scripts asserting on those files** — **RETIRE the wholly-dead ones, SURGICALLY fix the mixed ones.** This is a *content* decision about what each script should assert now, which is why it needs owner byte-review before anything lands.
3. **★★ Do NOT harden `readText` to swallow ENOENT.** Explicitly rejected: every assertion on a deleted surface would pass **vacuously** — a false-green, the class this project has been bitten by twice.
4. ~~**KEEP everything live-shared:** `/api/mentor` + `types/mentor.ts` + `MentorSolveDrawer` (**LIVE in `PracticePage`**)~~ — **SUPERSEDED/CORRECTED by #516: `/api/mentor` + `MentorSolveDrawer` — **BOTH DELETED by #516. The "LIVE in PracticePage" claim recorded here was FALSE**: the drawer was MOUNTED but unreachable (its only trigger prop arrived as an unused `_onOpenMentorBoard`), and `/api/mentor` had no product caller left once the old tutor died. `types/mentor.ts` survives only because it feeds `aiClient`.** The new `/tutor` stack is kept.
5. **`topicHubMastery` UNTOUCHED — the owner is still holding that decision.**

**★ STOP BEFORE COMMIT** — report the deletion set + the per-script decisions for byte-review.

**Known landmines for PR-2, already verified so they need not be re-derived:**
- **A CI-matrix script that NAMES a deleted path is not automatically a break.** `topickey_guard_acceptance.mjs:115` lists `pages/TopicHub.tsx` in `B_ALLOW` — a **skip**-list consulted while walking files that *exist*. Deleting the file leaves the entry merely unused: no read, no ENOENT. **All 14 matrix scripts were enumerated; zero of the 16 affected ops scripts are among them ⇒ CI stays green.** (Cleaning the now-stale allowlist line is a 1-line tidy, zero risk — nothing asserts on `B_ALLOW.size`.)
- `backlog_1_19_acceptance.mjs:120` hard-reads **`pages/Onboarding.tsx`** — which **survives** (App.tsx is frozen, so the page stays inert on disk). Not a PR-2 problem.

### What #512 actually fixed, for the record
The old `"Teach me"` drawer was **LIVE on every Topic Hub concept row**, sitting *beside* the new "Stuck? Ask" — students saw both. Retiring it was a **product removal, not a cleanup**. Onboarding is retired for **new AND returning** users (see below). And referral crediting was relocated out of the page being retired, fixing a latent double-credit bug.

**★★ Three things worth carrying forward:**
1. **The `Date.now()`-string → `user.uid` switch was a CORRECTNESS fix, not an identifier tidy-up.** `addReferralToCode:88` dedups on `referrals.includes(friendIdentifier)`; a fresh timestamp can never match, so **the dedup was inert and a student could be credited twice**.
2. **The onboarding fix is WIDER than new signups.** `hasProfile` read the **bare** key `lazytopper.profile.v2` while `studentCloudStore.ts:23` only ever writes `lazytopper.profile.v2:<uid>` ⇒ permanently `false` ⇒ **every** login, returning users included, was already hitting `/onboarding`. Resolves `[FU-LOGIN-HASPROFILE-DEAD-KEY]`. **The bare-vs-prefixed key mismatch is a bug CLASS worth watching for elsewhere.**
3. **A delete-only test edit proves nothing.** The replacement guard asserts the **absent** case (gone as text, `button` **and** `link`) *together with* the **positive** case (every row still has its `/tutor` link) — and was **mutation-tested**: re-injecting the button turns it RED. The harness also had to be given `tutorHrefForConcept`, or the guard would have asserted against a strawman row that never had the replacement.

**The follow-ups this arc opened / left open:**
- **`[FU-TUTOR-LEGACY-RETIRE]`** — **PR-1 half done (behaviour). PR-2 (deletions) is the remaining half.**
- **`[FU-MASTERY-WRITE-ORPHAN]`** — after #512 the old tutor's mastery WRITE is unreachable, so `saveTopicMasterySnapshot` has no live caller. Nothing breaks (readers already tolerate empty). **Owner is HOLDING the mastery decision; do not unwire it in PR-2.** A separate mastery-retirement audit already exists.
- **`[FU-SIGNUP-UNSAFE-REDIRECT]`** — `SignUpPage.tsx:52` uses `st.from` **without** `isSafeInternalPath`, unlike `Login.tsx:865-868`. Doctrine is "safe redirects always". **Pre-existing; deliberately not folded into a retirement PR.** Its own small PR.
- **`[FU-APP-TSX-FROZEN-RESIDUE]`** — the inert `/onboarding` route + `import Onboarding` + `pages/Onboarding.tsx` survive only because `App.tsx` is gate-frozen. **Same class as `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]` from the MockBuilder lane — these should be merged into ONE "unfreeze App.tsx and sweep the residue" item.**
- **`[FU-OPS-SCRIPTS-PATH-COUPLING]`** — ~27 `scripts/ops/*.mjs` hard-read product files by path and throw ENOENT when one is deleted. None are CI-gated, so they rot invisibly. **PR-2 addresses the tutor-adjacent ones; the general hardening pass remains open.**

**Still in flight from earlier waves** (untouched by #512): `[FU-BANK-GARBLED-ANSWER-CLASS]`, `[FU-PRACTICE-CONTROLS-REFRESH-STALE]`, `[FU-TSCONFIG-EXCLUDES-TESTS]`, `[FU-PRACTICEINSIGHTS-STALE-COMMENT]`, `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]`, `[FU-HPQ-PREDICTED-MOCK]`, `[FU-QP-WRITTEN-BINARY-CHECK]`.

---

## (superseded) NEXT — post-**#511 - THE 223 UNDER-STEPPED D/E ROWS NOW CARRY REAL CBSE STEP-MARKED SOLUTIONS.** Trunk `856d556`. 87 files, +831/-356; [FU-BANK-SCARCE-BAND-MISBANDING] Class (b) RESOLVED — the whole mis-banding lane is now CLOSED; 1 new FU opened.

## NEXT - 2026-07-21 (post-#511). Read this block first.

**The bank mis-banding lane is CLOSED end-to-end.** Class (a) by `#504` (44 rows relabelled off a bogus 5-mark Section-D), Class (b) by `#511` (`856d556`) — 223 genuine D/E rows that were *correctly banded all along* but whose `solutionSteps` had never been broken into the CBSE per-step scheme now carry `[N mark]` prefixes summing exactly to their marks. Validator: thin 220→**0**, bad-sum 3→**0**, compliant 1,137→**1,360**. **Do not re-open either class.**

**★★ The one thing to carry forward from #511:** the anti-fabrication guarantee was proven by **deep-comparing the assembled `canonicalQuestionBank` export at trunk vs post-edit, field-by-field across all 8,584 rows** — not by grepping the diff. Result: `forbiddenFieldChanges []`, `changesOutsideThe223 []`. **Any future data lane that must promise "I changed only field X" should prove it this way.** A diff grep shows which lines *look* touched; it cannot prove a question is unchanged.

**★ And the finding nobody expected:** forcing the per-step structure **exposed real content wrongness the collapsed one-line format had hidden** — two rows carried the solution to an entirely different question, one had an unbalanced equation, one had a source equation that ignored Pythagoras, plus an arithmetic error, a rounding slip, and one row whose whole solution was the string `"[Sample Paper 2010]"`. All fixed in #511. **Treat "the solution is one run-on paragraph" as a correctness smell, not a formatting nit.**

**The one follow-up this opened:**
- **`[FU-BANK-GARBLED-ANSWER-CLASS]`** — ~15 rows whose raw `answer` field is still OCR garbage (SAV/STAT/PROB/QE PYQ rows; their `finalAnswer` is now clean), plus **`PYQ-M-2026-CG-002`**, whose `questionText` welds a circle/tangent problem to an unrelated parallelogram proof. **Correctly out of #511's scope: that lane authors SOLUTIONS, these are QUESTION-defects and need their own pass** with the source papers (pymupdf; `pdfplumber` remains BANNED). See `OPEN_QUESTIONS_AND_FOLLOWUPS.md` for the full row list.

**Still in flight from earlier waves** (untouched by #511): `[FU-PRACTICE-CONTROLS-REFRESH-STALE]`, `[FU-TSCONFIG-EXCLUDES-TESTS]`, `[FU-PRACTICEINSIGHTS-STALE-COMMENT]`, `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]`, `[FU-HPQ-PREDICTED-MOCK]`, `[FU-QP-WRITTEN-BINARY-CHECK]`.

---

## (superseded) NEXT - 2026-07-21 (post-#509).

**Wave-2 is CLOSED — one PR, two commit-sections, one handoff.** `#509` (`41277c1`) fixed the owner-reported fresh-set bug (**LIVE-VERIFIED**) and repaired all four red vitest suites, deleting **every** `--exclude` from `quality-gate.yml`. The gate is now **fully strict**: 60 files / 789 tests, no exclusions, a red suite fails CI. **Do not add a new `--exclude` — the list only ever shrinks.**

**The three follow-ups this opened, in priority order:**
1. **`[FU-PRACTICE-CONTROLS-REFRESH-STALE]`** — the tiny fast-follow. `PracticeControls`' "Refresh set" still calls the bare `regenerateQuestions()` and carries the same latent staleness the scorecard CTA had. **Owner's ruling: give it its OWN runtime trace + regression test; do NOT blind-route it through `buildFreshSet`** — it may want different semantics from "build a fresh set".
2. **`[FU-TSCONFIG-EXCLUDES-TESTS]`** — **nothing typechecks test files** (`tsconfig.app.json` excludes `*.test.ts(x)`), the root reason the four suites rotted silently. Close to free: typechecking the four surfaced exactly one error, the parity test's deliberately-untyped `.cjs` import (`TS7016`). Needs a decision on typing that import, and on a separate tsconfig project vs widening the app one.
3. **`[FU-PRACTICEINSIGHTS-STALE-COMMENT]`** — one stale comment line at `practiceInsights.ts:292`. Fold into any nearby lane.

**Still in flight from earlier waves** (untouched by #509): `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]`, `[FU-HPQ-PREDICTED-MOCK]`, bank mis-banding **Class (b)** (~178 under-stepped genuine-5-mark rows), `[FU-QP-WRITTEN-BINARY-CHECK]`.

---

## (superseded) NEXT - 2026-07-21 (post-#505).

**Wave-1 Lane B (MOCKBUILDER FULL DELETION) is CLOSED.** `[FU-MOCKBUILDER-FULL-DELETE]` RESOLVED - `#505` (`b810055`) removed the whole feature: the HPQ "Mock basket", StudyPlanPage's "Quick mock" button, `buildMockBuilderUrl`, and the command-palette entry, plus A-1 the orphaned `mock_builder` paywall gate (UpgradeModal was advertising a deleted feature), A-2 the dead `utils/mockBuilder.ts` (+ its `syllabusGuard.ts` allowlist entry, root guard matrix re-run 190/190), and A-3 the stale `sitemap.xml` URL. The `/mock-builder`->`/practice-hub` redirect + `:356` nav-check are KEPT. Owner MERGED; routing observed-green on the linux CI run. **Two follow-ups fall out:**
- `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]` - a dedicated App.tsx-scoped PR: remove the inert dead `navigateToMockBuilder` case AND narrow the two overlay gates (`quick_practice`/`check_improve` `_overlay_additive_acceptance.mjs`) from "App.tsx zero-diff" to "the `/practice` + `/check-improve` route elements unchanged". The freeze is over-broad and blocks any legitimate App.tsx edit; the inert case was left ONLY to keep this deletion CI-green without touching those locked lanes' guards.
- `[FU-HPQ-PREDICTED-MOCK]` - the approved HPQ-mock feature: a `rankBy` seam on the shared `drawBalancedSet` + an additive "Predicted paper" toggle on BOTH Full Mock and Chapter Test, ranked by `getAdjustedScore`. Its own PR + a FULL Full Mock live-verify (blueprint AND predicted modes).

**Also merged to trunk `b810055` (documented in CURRENT_STATE / SESSION_LOG):** `#504` (bank Class-(a) mark relabel — [FU-BANK-SCARCE-BAND-MISBANDING] Class-a + [FU-AITIER-MARKS-MISMATCH] RESOLVED; Class-(b) ~178 under-stepped D/E solutions STILL OPEN) and `#503` (the CI-vitest gate, whose 4 `--exclude`'d test-fix FUs remain open — see the historical block below).

### (post-#503) - the CI-vitest lane, now historical (read this block first)

**Wave-1 Lane A (CI-VITEST) is CLOSED.** `[FU-CI-GATE-VITEST]` RESOLVED - `#503` (`579822e`) wired one required `Vitest suites (lazytopper)` step into the repo-root `quality-gate.yml`, linux runner. Infra-only, +24, one file. **The gate immediately paid for itself: 4 suites were already silently RED on trunk** (they rotted because vitest was never gated). They are `--exclude`'d, each its own small product/test lane that ENDS by deleting its `--exclude` line:
- `[FU-CONCEPTSPINE-TEST-STALE]` - `ConceptSpine.test.tsx`, data-drift stale.
- `[FU-OBJSCORING-PARITY-TEST-RED]` - `objectiveScoring.parity.test.ts`, Vite can't load the sibling root `../../server/routes/objectiveScoring.cjs`.
- `[FU-PRACTICEINSIGHTS-DURABLE-RED]` - `practiceInsights.durable.test.ts`, `firestore down` mock.
- `[FU-WORKSHEET-PDFEXPORT-TEST-RED]` - `worksheetPdfExport.test.ts`, `pdf.addImage is not a function` (jsPDF `vi.mock`'d).

**The other two Wave-1 lanes have since landed:**
- `[FU-MOCKBUILDER-FULL-DELETE]` - the FULL mock-builder feature deletion. A PRODUCT question (what should "Build a Mock Paper" DO now the page is gone?), not a mechanical delete - see OPEN_QUESTIONS. **(merged #505, trunk tip `b810055` — its own lane/handoff.)**
- bank mis-banding — **Class (a) SHIPPED (#504, trunk `b810055`, owner LIVE-VERIFIED):** 44 rows relabelled off a bogus 5-mark Section-D (37 MCQ/AR → A/1 format-unchanged binary; 7 short VSA → B/2, PYQ-grounded + re-authored 2-mark steps); `[FU-BANK-SCARCE-BAND-MISBANDING]` Class (a) + `[FU-AITIER-MARKS-MISMATCH]` RESOLVED. **Class (b) (~178 under-stepped genuine-5-mark rows) remains OPEN** — a different defect, its own future content lane.

### DOCTRINE TO CARRY (earned this lane)
- **A single Windows full-run is a FLAKY ORACLE, not evidence of linux status.** A ~1200s collect fires 5s timeouts on random suites; ISOLATE each suspect (or read the fast linux runner) before calling a suite red.
- **A green run that EXCLUDES a suite cannot report that suite's status.** To confirm the 4 reds on linux, a temporary `continue-on-error` diagnostic step ran only them, then was REVERTED (net diff unchanged). Prove it on the real runner; don't assume.
- **The determinism reasoning held** - mocks / module-resolution / data-drift failures are platform-independent, so they reproduce on linux. But it was proven, not asserted.
- **Put the exclusion in the workflow YAML, not config.** vitest 3.2.4 `--exclude` merges with defaults (no `node_modules` leak); local `npm test` keeps showing all 59 suites.
- **Always check the repo ROOT `.github/workflows/` before concluding a workflow is absent** - a `lazytopper/.github/` predecessor once never registered.

---

# Updated: 2026-07-20 (post-**#501 - THE QP SCORECARD DENOMINATOR BUG IS FIXED.** Trunk `7979a89`. Owner LIVE-VERIFIED "5 of 5". The scorecard "of N" now counts the DISPLAYED set, not the over-fetched pool.)

## NEXT - 2026-07-20 (post-#501). Read this block first.

**The QP scorecard lane is CLOSED - this was the last task on it.** #501 fixed the denominator (feed-only, `PracticePage.tsx`; forbidden `ResultsScorecard.tsx` / `scorecardVariants.ts` untouched); owner LIVE-VERIFIED "5 of 5". `[FU-QP-SCORECARD-ATTEMPTS-WIPED]` RESOLVED. The written-answer gap is re-scoped to the product lane `[FU-QP-WRITTEN-BINARY-CHECK]` (subjective answers checkable + graded BINARY 0/1 - that check produces the attempt signal; never fabricate attempts).

**The next Wave-1 lanes go to FRESH agents, in parallel - NOT this one:**
- `[FU-CI-GATE-VITEST]` - wire vitest into CI (it runs on linux, where it works today; nobody has added the step). The routing / aliveness / scorecard tests run locally only.
- `[FU-MOCKBUILDER-FULL-DELETE]` - the FULL mock-builder feature deletion. A PRODUCT question (what should "Build a Mock Paper" DO now the page is gone?), not a mechanical delete - see OPEN_QUESTIONS.
- bank mis-banding - a content-lane item.

### DOCTRINE TO CARRY (earned this lane)
- **Reproduce the path the OWNER used, not the one that's easy to mount.** A prior "does not reproduce" only drove the overlay seed (`source=tutor`, which bypasses preset-entry via `arrivedTargeted`); the bug lived on the FULL-PAGE path (`source=practice`). The overlay working was a false negative.
- **Correct the framing when the evidence corrects it.** An "attempted=0" written case constructed during investigation was mis-framed as half the bug; the owner's MCQ screenshot proved the bug was the DENOMINATOR only. The written "0 of N" survives only as a labeled test control.
- **Feed-only fixes stay feed-only; mutation-verify the guard.** The scorecard READ side (`ResultsScorecard` / `scorecardVariants`) was correct and FORBIDDEN; the bug was the FEED. Reverting only the `totalInSet` line reproduces "5 of 75".

---

# Updated: 2026-07-20 (post-**#492 → #494 → #496 — THE PRACTICE-HUB v6 REDESIGN IS LIVE.** Trunk `6d991c0`. Owner LIVE-VERIFIED. #498 deleted the dead MockBuilder page + the stale header comment.)

## ⏭️ NEXT — 2026-07-20 (post-hub-redesign). Read this block first.

**The practice-hub lane is CLOSED.** #492 (rebuild, routing frozen) → #494 (the grey-out) → #496 (vivid + the aliveness guard) are all merged and owner live-verified. **#498 (`6d991c0`)** deleted `pages/MockBuilder.tsx` (946 lines) and rewrote the stale header. The lane is done.

### ★ (1) The two OPEN follow-ups — read these before touching the hub again
- **`[FU-HUB-DROPDOWN-ZINDEX]` — BLOCKED ON AN OWNER DECISION, not on engineering.** The avatar dropdown is occluded by the hub cards. The root cause is verified (`DesktopShell`'s header sets `backdrop-filter: blur(12px)`, which **creates a stacking context** and traps the menu's `zIndex: 50` inside the header) and the fix is known and byte-reviewed (`position: relative; zIndex: 55` on the header — bounded `> 50` page content, `< 60` the full-screen drawers). **It cannot ship as things stand:** `DesktopShell.tsx` is an ABSOLUTE entry in the `FORBIDDEN` list of `check_improve_convergence_acceptance.mjs`, which runs on every PR with no lane-scoping and no exception mechanism — and there is no fix from outside the file, because the dropdown LIVES in `DesktopShell`. Two honest options only: amend the FORBIDDEN list as its own reviewed decision, or leave it deferred (it is cosmetic). **Do NOT silence the gate.**
- **`[FU-QP-SCORECARD-ATTEMPTS-WIPED]` — RESOLVED by #501 (see the top block).** ⚠ The diagnosis recorded here was WRONG and is kept only as historical record: the bug was the **DENOMINATOR**, not "0 attempted" and not a Refresh-set wipe, and `50` was the over-fetched POOL size (which varies), not `COUNT_SOFT_MAX`. The "not reproduced" claim was a false negative from testing only the overlay seed. The scorecard "of N" read `questions.length` (the pool) instead of `filteredQuestions.length` (the displayed set); fixed feed-only. Do NOT act on the superseded text below.

### ★★ DOCTRINE TO CARRY (earned this lane)
- **To prove a URL contract didn't move, CAPTURE BOTH SIDES AND DIFF.** One harness whose selectors match both vocabularies, run against trunk and the rebuild. Inspection cannot prove 25 URLs.
- **"Strictly frozen" can itself BE the regression** — reusing an existing builder that silently drops scope is not preservation.
- **MEASURE the rendered style before "restoring" it.** Two of three specced visual fixes were already present; the whole defect was one `opacity` line multiplying every descendant.
- **A commit-scoped gate needs a COMMIT.** The forbidden-path check diffs `base...HEAD`; a matrix run BEFORE committing prints a truthful-but-useless green. `scope:guard` is the mirror-image exception — it reads the working tree, so it runs pre-commit.
- **A spec can scope a forbidden file; only the gate decides what merges.**
- **Mutation-test every guard, and don't over-tighten it.** The aliveness guard's stripe check is a floor (≥ 0.8), not an equality — the strict form would have failed trunk AND the prototype.

### ★ SCOPE BOUNDARY — the practice-hub redesign is a SEPARATE lane
#492 (v6 redesign) + #494 (the opacity fix) are merged and a closing hub PR is open. **That lane gets its OWN handoff, written when it closes** — do NOT fold it into the tutor arc. ⚠ **Do NOT delete `feat/desktop-pr-hub-polish-close`** — it is unmerged work belonging to that lane.

### ★ (1) The open follow-ups from this arc (all small, none blocking)
- `[FU-QP-OVERLAY-INMEMORY-HANDBACK]` — the overlay uses the storage round-trip hand-back; mirror C&I's in-memory Option 2b (needs a small in-process record+payload builder).
- `[FU-CI-OVERLAY-NAMED-RETURN]` — C&I's overlay chrome is still a bare ✕ (aria-label only); give it the named return QP got in #495, for parity. Deliberately not done in #495 to keep C&I byte-identical.
- `[FU-QP-OVERLAY-CONTAINED-NAV-LABELS]` — the contained navigator turns residual in-panel navs into "return to the tutor" (safe, never dead-ends), but those controls' LABELS still name destinations they no longer reach in overlay mode. Suppress or relabel them in overlay mode.
- `[FU-QP-MULTITOPIC-EXAM-WEIGHT]` — swap `topicShare()` from bank-availability to exam-trends weight (a one-function edit by design; needs `getTopicWeight()` exposed).

### ★★ DOCTRINE TO CARRY (earned the hard way this arc)
- **A test for anything that renders inside the app's router/shell MUST reproduce the production wrapper tree** — an outer router at the real nesting depth — **and include a CONTROL case that reproduces the bug.** Mounting in isolation proves structure, not production. And check what your GATE asserts: #490's gate asserted the defect (that a nested router was mounted).
- **Gates prove the machinery; only live-verify proves the experience.** #481 shipped unreachable, #484 a broken gesture, #490 an illegal router — all green on gates and CI, all caught by the owner's live eyes. A novel render/routing pattern gets live-verified on the Vercel preview BEFORE merge.
- **Spike a proposed fix against the real library before building it.** The obvious `<Routes location>` fix ALSO threw (parent-base invariant); only running it revealed that. Don't reason about an API — execute it.
- **Mutation-verify load-bearing assertions** — "not green until I've made it fail" — and verify the mutation actually landed in CODE (mine once landed in a comment the gate strips, and falsely "passed").
- **Re-run git-scoped gates POST-COMMIT** — a three-dot `base...HEAD` forbidden-diff passes falsely on uncommitted work.
- **Revert-first when production is broken and the fix isn't quick AND certain.**

---

# Updated: 2026-07-19 (post-**#488 — QP MULTI-TOPIC PRESETS LIVE.** Trunk `9edb939`. Owner LIVE-VERIFIED, both Maths & Science. A ≥2-topic hub selection now produces a genuine pooled-and-shuffled mixed set (shape 3c: per-topic fan-out + merge). Single-topic byte-identical, zero engine edits, `sessionRecords.ts` byte-identical. **The QP SURFACE arc is COMPLETE — reachable, navigable, single + multi-topic.**)

## ⏭️ NEXT — 2026-07-19 (post-#488). Read this block first.

**#488 shipped Piece 2 (multi-topic); this is its docs handoff.** The QP surface is done end-to-end (entry, reachable, navigable, single + multi-topic). What remains, in order:

### ★ (1) THE QP OVERLAY ON THE TUTOR — the C&I overlay's twin — dispatch as an INVESTIGATION lane FIRST
Host the real `PracticePage` over the tutor (reused verbatim), retiring the navigate/poll for the practice leg — the second of the two in-tutor overlays. **Investigation first:** does `PracticePage` render cleanly in a tutor panel? how does the **chooser→built** flow behave in a panel vs a page (the QP entry redesign AND multi-topic both live in that one component now)? ★ The graded-context READ is **already done** for QP — `composePracticeRecordReturnOpener` is the reference impl C&I's `returnedWork` block copied — so the overlay is only the HOSTING work. ⇒ **[FU-TUTOR-ROUNDTRIP-COUNT-5] + [FU-TUTOR-WAITING-BANNER] STILL HELD for the practice leg** — the QP overlay is what retires them; a HOLD with a reason, do not "just fix."

### ★ (2) [FU-QP-MULTITOPIC-EXAM-WEIGHT] — the small fast-follow
Swap `topicShare()` from bank-availability to exam-trends weight — a one-function edit by design (needs `getTopicWeight()` exposed, currently private in `predictionScoring.ts`). Do after the overlay, or as filler.

### ★★ DOCTRINE TO CARRY (earned #488)
- **AN INVESTIGATION LANE EARNS ITS KEEP BY FALSIFYING THE SPEC'S FRAMING FROM THE CODE, not just answering its questions.** #488's spec offered a 3a/3b fork; the investigation proved **3b structurally impossible** (`focusBankIds` only re-orders a pool already hard-scoped to one `topicKey` at `practiceSetGenerator.ts:287`) and found **3c** (mirror the shipped per-section fan-out, keyed on topic) — reusing the working machinery per-topic beat both spec options with **zero engine edits**.
- **A FORBIDDEN-FILE GUARD THAT DIFFS `base...HEAD` (three-dot) PASSES FALSELY ON UNCOMMITTED WORK.** #488's first cut edited `sessionRecords.ts` (on lane #476's forbidden list); the ops-matrix guard went green because the change wasn't committed yet. Caught by reasoning about the guard, not by the guard. ⇒ COMMIT before trusting a git-scoped guard; keep the additive change OUT of the forbidden file (moved `topicKeys` to the non-forbidden QP service). Strengthens `[FU-CI-GATE-VITEST]` — the new suites (pure 18/18 + router 4/4) ran locally only.
- **Re-derive trunk EVERY session** via `git ls-remote`; ⚠ CLAUDE.md §2's HEAD==`CURRENT_STATE`-SHA check is structurally unsatisfiable after a docs PR advances trunk (`[FU-CLAUDE-MD-SESSION-START-SHA]`) — verify HEAD is trunk and proceed, don't stop.

---

# Updated: 2026-07-19 (post-**#483 → #486 — THE QP A1 ENTRY REDESIGN NOW WORKS.** Trunk `889ab6d`. All four owner LIVE-VERIFIED. The #481 presets are now reachable from the hub (#483, source-keyed gate) AND navigable both ways — browser-back (#485, real `built=1` history entry) and the breadcrumb "Back" CTA (#486) both return to the preset chooser. **The honest two-step: #484 shipped a broken no-op push that passed every gate + CI + 14/14 [the test never mounted a router], owner live-verify caught it, #485 fixed it with a real search param + a router-mounted test.** Engine/presets/persistence/hub byte-identical throughout.)

## ⏭️ NEXT — 2026-07-19 (post-arc). Read this block first.

**The QP fix-arc (#483→#486) is COMPLETE and this is its combined docs handoff.** The QP A1 entry is now reachable and navigable. Two things remain in the QP line of work, in order:

### ★ (1) PIECE 2 — MULTI-TOPIC PRESETS — dispatch as an INVESTIGATION lane FIRST (un-parks `[FU-PRACTICEHUB-MULTITOPIC-CONTEXT-DROPPED]`)
Let the preset entry carry a multi-topic scope rather than collapsing to a single topic (today the hub's multi-topic selection arrives as `topic=<first>` and the presets build against the first topic only). **Do NOT jump to a build** — the fetch fork (3a/3b) and **rotation-across-topics** semantics (how `seenQuestionIds`/`sessionRotationOffset` behave across a multi-topic pool) are **unverified**. Investigation first, then a staged build. This is a **NEW lane with its own future handoff** — not part of this arc.

### ★ (2) THE QUICK PRACTICE OVERLAY — the C&I overlay's twin (groundwork mapped earlier this arc)
Host the real `PracticePage` over the tutor (reused verbatim), retiring the navigate/poll for the practice leg — the second of the two in-tutor overlays. Carry the graded-context doctrine: a change to the model's input ships on a LIVE eval, and QP already hands the tutor its graded work via `perQuestionRef` (the C&I `returnedWork` block is the reference impl). ⇒ **[FU-TUTOR-ROUNDTRIP-COUNT-5] + [FU-TUTOR-WAITING-BANNER] STILL HELD for the practice leg** — the QP overlay is what retires them; a HOLD with a reason, do not "just fix."

### ★★ DOCTRINE TO CARRY (earned this arc — the two lessons)
- **LIVE-VERIFY REACHABILITY AND THE GESTURE, not just correctness.** #481 shipped unreachable; #484 shipped a broken back-gesture. BOTH passed every green gate and CI. Green gates prove the code is *structurally right*; only walking the real navigation on the stable link proves the entry condition *occurs* and the gesture *works*. ⇒ `[FU-QP-PRESETS-UNREACHABLE]` (#483), `[FU-QP-BACK-NAV]` (#485/#486).
- **A ROUTER/HISTORY claim needs a ROUTER-MOUNTED test, never a pure-helper test alone.** #484's 14/14 asserted the decision logic in isolation but never mounted a router to prove the history entry is *created and poppable* — that is exactly what let it ship broken. #485/#486 use `createMemoryRouter` harnesses. **Strengthens `[FU-CI-GATE-VITEST]`** — these router tests only ran locally (Windows rollup workaround); CI doesn't run vitest, so they don't gate PRs yet. Do NOT close it.
- **When a spec keys a gate on a discriminator, map EVERY producer of that URL before trusting the spec's enumeration** — #483's "only tutor carries a topic" premise was wrong (~21 entrypoints did); the correct fix was the inverse of the spec's literal rule.
- **Re-derive trunk EVERY session** via `git ls-remote`; ⚠ CLAUDE.md §2's HEAD==`CURRENT_STATE`-SHA check is structurally unsatisfiable after a docs PR advances trunk (`[FU-CLAUDE-MD-SESSION-START-SHA]`) — verify HEAD is trunk and proceed, don't stop.

---

# Updated: 2026-07-19 (post-**#481 — QUICK PRACTICE A1: PROGRESSIVE-DISCLOSURE ENTRY + OPTIONAL TIMER.** Trunk `ec3275c`. Owner LIVE-VERIFIED. QP now opens on four preset cards + Customise (full five-dim filter incl. Source) + optional timer + mobile carousel — presentation-only, engine/rotation/persistence byte-identical. ★★ **But the presets shipped correct-but-UNREACHABLE** — gated on a topic-less "direct visit" state that production never produces (every route carries `topic=` → auto-build) — **owner live-verify caught what green gates could not.** The hub-reachability fix (Piece 1) is in flight.)

## ⏭️ NEXT — 2026-07-19. Read this block first.

**#481 shipped the QP A1 entry; this session is its docs handoff.** Three things, in order — the first two are BATCHED into a combined handoff later (owner ruling); this handoff closes **#481 only**:

### ★ (1) QP HUB-REACHABILITY FIX — Piece 1 (dispatched, `feat/desktop-pr-qp-presets-hub-reachable`)
Re-gate the preset entry on **`source`**, not on the absence of a `topic` param: `source=practice` (hub/direct) → show presets; `source=tutor` (the tutor hand-off) → auto-build and bypass. #481's presets are correct but never render in production because every real QP route carries `topic=` (hub → pick topic → CTA) → `arrivedTargeted` → auto-build. ⇒ `[FU-QP-PRESETS-UNREACHABLE]`.

### ★ (2) MULTI-TOPIC PRESETS — Piece 2 (un-parks `[FU-PRACTICEHUB-MULTITOPIC-CONTEXT-DROPPED]`)
Let the preset entry carry a multi-topic scope (the hub can pass more than one topic) rather than collapsing to a single topic. Batched with Piece 1 in the combined handoff.

### ★ (3) THE QUICK PRACTICE OVERLAY — the C&I overlay's twin
The overlay MECHANISM (hosting the real `PracticePage` over the tutor, reused verbatim) — the second of the two in-tutor overlays. Carry the graded-context doctrine: a change to the model's input ships on a LIVE eval, and QP already hands the tutor its graded work via `perQuestionRef` (the C&I `returnedWork` block is the reference impl).

### ★★ DOCTRINE TO CARRY (earned this arc)
- **LIVE-VERIFY REACHABILITY, NOT JUST CORRECTNESS.** A spec that scopes a feature to an unreachable URL state ships something invisible. Green gates prove the code is *right*; only walking the real navigation proves the entry condition ever *occurs*. #481's presets were byte-correct and never appeared. ⇒ `[FU-QP-PRESETS-UNREACHABLE]`.
- **Re-derive trunk EVERY session** via `git ls-remote`; **three-way diffs**; **`merge-base --is-ancestor`** before believing a stacked PR landed.

---

# Updated: 2026-07-18 (post-**#478 + #479 — THE TUTOR READS THE GRADED WORK.** Trunk `a198bf1`. Owner LIVE-VERIFIED + a real 28-call rubric-2 eval. On C&I overlay return the tutor now names the question AND the actual lost step (question + per-step digest reach the model via `returnedWork`); #479 flipped `RETURNED_WORK_DIGEST_ENABLED` ON after the live eval showed the digest CLOSES a confabulation path. **The C&I overlay + graded-context arc is COMPLETE; the QP loop overlay is its twin, and it is next.**)

## ⏭️ NEXT — 2026-07-18. Read this block first.

**The graded-context arc shipped (#478 seams + #479 digest); this session is its docs handoff.** ONE thing is next: **the Quick Practice loop overlay** — the second of the two overlays the whole line of work serves (QP + C&I in-tutor, so a student never leaves the thread).

> **★ Carry the graded-context doctrine into the QP overlay:** a change to the **model's input** ships on a **LIVE eval**, not a byte-diff — #479's flip was decided by 28 real `gemini-2.5-flash` calls (rubric-2 clean, 12/12 digest-ON runs grounded), and the eval found the flag ON is **safer** than OFF (question-only, the model *assumes* which steps were right; the digest lets it read the `status` list). When the QP overlay feeds its own graded work to the model, gate it the same way. ★ Confirm the QP `returnedWork`/question-to-model lane matches the C&I one #478 just shipped (`composeCheckImproveRichReturnOpener` + the `returnedWork` block are the reference impl). ★ Eval-harness recipe (reusable): load `.env` from the MAIN checkout, `require` the server `.cjs` from the WORKTREE (pure node, no `node_modules`), drive the real `handleTutorRequest` (`isStubMode → false`); openers/payloads are the deterministic acceptance-script values — don't re-run the model to get them.

### ★ (1) THE QUICK PRACTICE OVERLAY — the C&I overlay's twin (groundwork mapped this session)
Mirror what #476 did for C&I: the tutor's "Practise this" CTA opens the **real `PracticePage` as an in-tree panel** over the tutor (right-slide desktop/tablet, full-screen mobile sheet), the student practises, and the result is handed back — retiring the navigate/poll for the practice leg. Verified this session that **QP is already overlay-ready in most respects:**
- `PracticePage.tsx` is **ONE component** (zero `useIsDesktop`) — no twin to fight.
- It **auto-builds a concept-scoped set on tutor entry** (`:641 arrivedTargeted → setIsBuilt(true)` when a `topic` param is present).
- It **already has a scorecard** (the same `ResultsScorecard`, QP variant).
- It **already streams a return payload** (`practiceInsights/attempts`, matched by `matchReturningAttempts`).

**Pieces still needed (staged — do NOT bundle):**
- **Stage 1 (presentation, safe now):** A1 progressive disclosure (`[FU-QP-PROGRESSIVE-DISCLOSURE]`, mockup owner-approved — ★ presets are **DIRECT-VISIT only**; tutor entry auto-builds, bypassing them) + an optional student-toggled timer.
- **Stage 2 (investigation, entangled — investigate together):** type-scoped tutor entry ("3 MCQs on this concept" ⇒ wire `getQuestionIdsForQType → focusBankIds`; **type is NOT carried today**) AND QP durable session identity (name each set at "start practising" so the scorecard is a referenceable record, like C&I).
- **Parked (off the tutor path):** `[FU-PRACTICEHUB-MULTITOPIC-CONTEXT-DROPPED]` + `[FU-QP-FILTER-SYSTEM-AUDIT]`.

⇒ **[FU-TUTOR-ROUNDTRIP-COUNT-5] + [FU-TUTOR-WAITING-BANNER] — STILL HELD FOR THE PRACTICE LEG.** #476 retired the navigate/poll/banner for the **check-improve** leg (the overlay replaced it); the **practice** leg still routes out and keeps `count:5` + the banner. The QP overlay is what retires them there — a HOLD with a reason, do not "just fix" them.

### ★ DOCTRINE TO CARRY (earned across this arc — not decoration)
- **Re-derive trunk EVERY session** via `git ls-remote origin base/approved-thru-437`. Never trust a written SHA — ⚠ CLAUDE.md §2's HEAD==`CURRENT_STATE`-SHA check is **structurally unsatisfiable** after a docs PR advances trunk past the SHA it records (`[FU-CLAUDE-MD-SESSION-START-SHA]`); verify HEAD is trunk and proceed, don't stop.
- **Three-way diffs from `git merge-base`**, never two-dot — a two-dot diff against a moved trunk shows other lanes' work as your deletion.
- **Verify by RUNNING, not reading.** Both #476 gates were RUN on the tree, not trusted. A frozen spec premise about a hook's scope (`useIsDesktop`) was incomplete — tracing what the hook ACTUALLY gated (chrome, not just camera) is what caught it, same species as #472's 6th site.
- **`git merge-base --is-ancestor pr/N origin/base/approved-thru-437`** before believing a stacked PR merged — the orphan trap fired THREE times the convergence arc.

---

## ⏭️ SESSION CLOSED — 2026-07-17. (Prior — the NCERT tutor arc.)

### ⚠️ [FU-TUTOR-CJS-STALE-PLUMBING-COMMENT] — **the one open item #464 left**
**`lazytopper/server/routes/tutor.cjs:101` is FALSE on trunk right now:** *"`hasNcertPage` is **plumbing only today: figurePanelBlock() does not read it yet**, so this changes nothing the model sees. **Using it is the tutor-round-trip lane's sequenced task.**"* — **#464 made `figurePanelBlock` read it** (`tutorSystemPrompt.cjs:264` + the `:269` gate). ⇒ **a SPENT INSTRUCTION LEFT IN PLACE, and it is the very comment that dispatched #464.** ★★ **Grep `hasNcertPage`, land there, and you will conclude the work is undone and possibly redo it.** **It is done. Live. Owner-verified.** **Fix = strike/replace that comment IN PLACE** (the #451/#454 ruling: *a stale instruction is worse than none — it looks like diligence*). **Comment-only; PRODUCT file ⇒ needs an owner-approved product PR** (it could not ride the docs-only PR that logged it, §8).

### ★ NEXT SESSION'S WORK (specced by the owner, deliberately NOT started tonight)
**Quick Practice + Check & Improve as IN-TUTOR OVERLAYS**, reusing the real pages **verbatim**. ⇒ **[FU-TUTOR-ROUNDTRIP-COUNT-5] (the hardcoded `count: 5`) + [FU-TUTOR-WAITING-BANNER] (the "tutor is waiting" banner / scorecard-return-row) REMAIN HELD** — that architecture would make the round-trip **banner/count-link mechanism secondary**, so building either now risks throwing it away. ***A HOLD with a reason — do NOT "just fix" them because they look like one-liners.***

### ★ Standing lessons this session earned — apply them, they are not decoration
- ★★ **A CORRECTION THAT IS NOT PUSHED DOES NOT EXIST** (#462/#463). If a claim you have **already discovered to be false** sits in an open PR, **SAY SO** — that outranks waiting politely for approval on the mechanism that would fix it. *Saying it needs no approval.*
- ★★ **A GREEN GATE CAN PROVE NOTHING.** Four instances tonight: an **unrun vitest suite** ([FU-CI-GATE-VITEST], **escalated — owner wants its own priority conversation**); **`scope:guard` returning `no changes`** on a rebased (clean) tree; **prompt gates that do not read English**; and **`TSC EXIT: 0` from `$?` after a pipe** (that is `tail`'s status — run tsc **bare**).
- ★★ **ONE RENDERED EXAMPLE IS NOT COVERAGE** — #464's harness caught a real bug (an unconditional directive describing a marker absent from its own list) that the mixed-case render could not. **Assert the ABSENT cases.**
- ★★ **CARRY THE QUESTION, NOT THE EXPECTED ANSWER.** Two dispatches in a row named the wrong location: #460's *"gate in `useTutorSession.ts`"* (there is none — it is `TutorPage.tsx:356`) and #464's *"`tutor.cjs:226`"* (`figurePanelBlock` is in **`tutorSystemPrompt.cjs:226`**; `tutor.cjs:226` is an unrelated canned turn). **Right line number, wrong file — twice. Re-derive the location; never copy a line number without re-confirming its file.** ⚠ **Watch for a third occurrence.**
- ★ **DOCS-vs-DOCS is a real collision class** (the 13th stale-base catch): two docs lanes prepend to the same six files ⇒ **all six conflict**, and **a UI merge can duplicate a header / break structure** — no gate reads `handoff/`. **Confirm no other docs PR is open BEFORE cutting one**, and **re-verify every cross-lane claim AT REBASE.**

### Branch cleanup
**The owner does ONE sweep** across everything accumulated tonight. **No agent action** (§3 — branch deletion is never auto-approved).

---

# (superseded) Updated: 2026-07-17 (post-PR **#460 — A STUDENT WHO ASKS TO PRACTISE GETS THE HAND-OFF.** **Live trunk `7be651d`** (`be200cb` is only #460's squash; #461 `d364d03` + #463 landed after). Owner BYTE-REVIEWED, then LIVE-VERIFIED **all three probes**: direct ask → CTA · *"Can you give me an example?"* → **taught, NO CTA (the boundary held)** · offer→agree → CTA unregressed. **1 file, PROMPT TEXT ONLY.** ★★ **The dispatch pointed at a gate that does not exist** — `useTutorSession.ts` only ATTACHES the tag (`:345`); the real gate is **`TutorPage.tsx:356`**, firing on **tag PRESENCE** with no agreement-state condition ⇒ the restriction lived **entirely in the prompt's English**, and editing `useTutorSession.ts` as instructed would have **invented a client-side coupling the design deliberately kept server-side**. ✅ **#457 + #459 ARE documented — by #461 (`d364d03`).** *(**CORRECTED BY #463.** This line originally said they were undocumented: **true when written, FALSE within the hour** — #461 merged mid-write and paid that exact debt. ★★ **The correction was written but NEVER PUSHED** — it sat on an unpushed local commit behind a `--force-with-lease` approval that was requested and not granted, while the conflict was resolved in the GitHub UI from the pre-correction commit and merged ⇒ **the false claim went live in six files.** ***A correction that is not pushed does not exist*** — **if a claim you already know to be false is sitting in an open PR, say so; that outranks waiting politely for approval on the mechanism that would fix it.** ★ The **13th** stale-base catch and the **first docs-vs-docs** one — a **new collision class**: two docs lanes prepending to the same six files. **Re-verify every cross-lane claim AT REBASE.**)*)

## ⏭️ IMMEDIATE NEXT — [FU-TUTOR-NCERT-PROACTIVE-MENTION], **UNBLOCKED**, off trunk `be200cb`

**The goal:** when a signalled figure's concept **has a real NCERT page**, the model should **proactively SAY so in plain words a student would understand** (*"there's also the real textbook page for this"*). ★ **NEVER make the student ask — a 15-year-old will not know the trigger phrase.**

**★ `hasNcertPage` is VERIFIED PRESENT IN CODE** (checked, not inferred from *"#457 landed"* — a landed PR is never proof a field shipped):
`conceptVisualCatalogue.ts:226` (on `CatalogueFigureOption`) → `:253` (`Boolean(row.ncertPage)`) → `tutorClient.ts:50` (wire) → **`tutor.cjs:111`** (rebuilt + coerced `=== true`).

**★★ The code names its own seam — `tutor.cjs:101`:** *"`hasNcertPage` is plumbing only today: `figurePanelBlock()` does not read it yet, so this changes nothing the model sees. Using it is the tutor-round-trip lane's sequenced task."*
⇒ **The work is in `figurePanelBlock()` (`tutorSystemPrompt.cjs:226`)**, which today filters options to **key/label only** and lists them as `- <key>: <label>`.

⚠ **`normalizeFigures` (`tutor.cjs:104`) is the TRUST BOUNDARY and REBUILDS each option** — its own comment: *"every new option field must be whitelisted HERE as well, or it is silently dropped and can never reach `buildTutorSystemPrompt`."* `hasNcertPage` **is** already whitelisted; remember this for any future field.

**Re-derive all of the above from the code before starting — do not trust these line numbers.** #457/#459 moved this area and it may move again.

**★★ HELD — do NOT build (unchanged):** the hardcoded **`count: 5`** and the **"tutor is waiting" banner / scorecard-return-row**, both pending the **overlay-architecture investigation** (QP + C&I may become **in-tutor overlays reusing the real pages verbatim** ⇒ the round-trip banner/count-link mechanism becomes **secondary**). *A HOLD with a reason — do not "just fix" them because they look like one-liners.*

---

# (superseded) Updated: 2026-07-16 (post-PR **#456 — THE TUTOR READS QP'S GRADED WORKING.** Squash `dfe3144`; **live trunk `084442b`** because **#457 landed on top mid-docs-write — the 12th stale-base catch, the second in two hours; #457's docs are owed by THAT lane.** Owner BYTE-REVIEWED the pushed diff, then LIVE-VERIFIED: ***"it does correctly identify the mistakes I made."*** The tutor's practice return-opener now names **where** a mark went, sourced from QP's own durable session record (#436) whose payload carries the **same grader's** per-step detail — QP's written-working path runs the **same grader as C&I**. ★ **Squash-merged ⇒ branch SHA `433135a` is NOT in trunk's ancestry — verify the CODE (`tutorRoundTrip.ts:125`), not the commit graph.**)
# Updated: 2026-07-17 (post-PR **#457 + #459 — ★★ THE NCERT PAGE ARC: DORMANT → LIVE → WINNABLE. Trunk `27e6ec2`** (`084442b` = #457's squash). **This docs PR pays BOTH debts — #458 recorded "#457's docs are OWED BY THAT LANE".** Owner BYTE-REVIEWED both pushed diffs, then **LIVE-VERIFIED ×3: maths p.11 · science p.132 · electricity·Ohm's law (the inline body)** — different subjects, Storage paths and offset entries ⇒ the pipe is reachable **generally**. **#457:** the affordance was **BUILT AND DORMANT, not missing** — `ExplanationPanel` already rendered the button whenever a row carried `ncertPage`; **zero of 54 rows had one** ⇒ pure data: **54→73 rows**, **65** with a page, coverage **13→22 topics**, `data.ts` **`306 added / 0 deleted`** (git *proving* the 54 originals untouched). **#459:** `resolveConceptVisual`'s own comment stated the ceiling — *"offered ALONGSIDE the body ... NOT as the body itself"* ⇒ a **whole-chapter** interactive outranked an **exact page** at ANY fit. New priority **in-play exam figure → real figure → NCERT page → interactive → gap** (**15 of 73 rows change**). ★★ **THE CATALOGUE IS TWO FILES AND ONLY ONE SHIPS** — `handoff/curation/conceptFigureCatalogue.curated.ts` is imported by **NOBODY** (app tsconfig includes only `src`); the wired copy is `conceptVisualCatalogue.data.ts`. **They had ALREADY DRIFTED** (#448's gap-fill rows + the label fixes lived only in `data.ts`) ⇒ always re-sync **curated ← data**; nothing enforces it ⇒ **[FU-CATALOGUE-SYNC-GUARD]**. ★★ **THE REPO'S OWN NCERT PAGE DATA IS UNTRUSTWORTHY — open the PDF:** a spec's `page_pdf` is **0-based in some specs and 1-based in others** (25/62 off by one; **Light's is plain wrong** — `fig_99` derives p.144, the caption is p.**143**), the **`source_ledger` misplaces electricity** (series p.192→really **182**, parallel 186→**185**, Ohm's law 176→**175**), and the field is named **three ways** (`printed_page`|`page_printed`|`ncert_page`). Verify folio **AND** section heading on the page. ★★ **PHOTOSYNTHESIS IS A VOCABULARY GAP, NOT A CATALOGUE GAP** — no such row exists in `boardEssentials` and CI hard-fails any non-live label; life-processes was already 5/5 ⇒ **do NOT re-file it as coverage**. ★★ **[FU-CI-GATE-VITEST]'s CEILING WAS WRONG — it is CHEAP, not hard:** vitest **runs on Windows** (drop the matching `@rollup/rollup-win32-x64-msvc` into rollup's own `node_modules`; **92/92**, local only, nothing committed) ⇒ **the real blocker is that nobody wired vitest into the linux CI job that already exists and already works.**)

## ⏭️ IMMEDIATE NEXT — the tutor prompt lane (post-#459), off trunk `27e6ec2`

### 1. ★ NCERT PROACTIVE-MENTION PROMPT FIX — **NOW UNBLOCKED; the field is CONFIRMED to arrive**
`hasNcertPage` reaches the prompt builder's doorstep and **survives the wire** — verified through `CatalogueFigureOption` → `TutorFigureOption` → **`normalizeFigures`** (which **REBUILDS** each option as `{key,label}` at the trust boundary and would otherwise have dropped it **by construction**; it now whitelists the field). **Nothing reads it yet and the prompt text is byte-identical** (`figurePanelBlock` renders only `` `- ${f.key}: ${f.label}` ``; `figures` is never `JSON.stringify`'d) ⇒ **the model still has NO idea NCERT pages exist**, which is exactly why it flatly answers *"I cannot open NCERT pages."*
**Your task: `figurePanelBlock` in `server/prompts/tutorSystemPrompt.cjs` — read `hasNcertPage` and have the model proactively say, in plain words a student would understand, that the real NCERT page is there.** ★ **Never ask the student to request it — a 15-year-old will not know the trigger phrase.** ★★ **This is a PROMPT change only. The button/inline page is UI: `ExplanationPanel` gates it purely on `visual.ncertPage`, and the model neither controls nor knows about it — the model picks WHICH concept via `[[figure:<key>]]`; the UI alone decides whether a page exists and renders it. That boundary is CORRECT — do not "fix" it by feeding the page to the model.**

### 2. `[[offer:practice]]` DIRECT-ASK CTA WIDENING — **#460 is OPEN (draft)**, that lane owns it.

**★★ HELD — do NOT build either, regardless of how small they look:** the hardcoded **`count: 5`** in the practice round-trip href · the **"tutor is waiting" banner / scorecard-return-row**. Both wait on the **overlay-architecture investigation** (QP and C&I may become **in-tutor overlays reusing the real pages verbatim**, making the banner/count-link mechanism **secondary**). *A HOLD with a reason, not a backlog line.*

---

# (superseded) Updated: 2026-07-16 (post-PR **#456 — THE TUTOR READS QP'S GRADED WORKING.** Squash `dfe3144`; **live trunk `084442b`** because **#457 landed on top mid-docs-write — the 12th stale-base catch, the second in two hours; #457's docs are owed by THAT lane.** Owner BYTE-REVIEWED the pushed diff, then LIVE-VERIFIED: ***"it does correctly identify the mistakes I made."*** The tutor's practice return-opener now names **where** a mark went, sourced from QP's own durable session record (#436) whose payload carries the **same grader's** per-step detail — QP's written-working path runs the **same grader as C&I**. ★ **Squash-merged ⇒ branch SHA `433135a` is NOT in trunk's ancestry — verify the CODE (`tutorRoundTrip.ts:125`), not the commit graph.**)

## (SUPERSEDED by the post-#459 pointer above) IMMEDIATE NEXT — tutor CTA + prompt work (post-#456), off trunk `084442b`
> **Kept for reasoning only. Item 2's blocker is CLEARED (`hasNcertPage` now arrives — see above); item 1 is #460's, open in draft. The HOLD below still stands.**

**★★ HELD — do NOT build either, regardless of how small they look:**
- **the hardcoded `count: 5`** in the practice round-trip href (`PracticePage.tsx`'s CTA-href count — do not touch it)
- **the "tutor is waiting" banner / scorecard-return-row** (do not add ANY scorecard-return UI)

**Both wait on a separate OVERLAY-ARCHITECTURE INVESTIGATION:** QP and Check & Improve may both become **in-tutor overlays reusing the real pages verbatim**, which would make the round-trip **banner/count-link mechanism secondary**. **Building either now risks throwing it away shortly after.** *This is a HOLD with a reason, not a backlog line — do not "just fix" it because it is a one-liner.*

### 1. WIDEN THE `[[offer:practice]]` CTA TRIGGER SET — dispatched, do this first
Today the sentinel fires **only when the tutor itself offers and the student agrees.** Add the **second path**: if the student **directly asks** to practise in the same turn (*"I want to try a few questions"*), the **same sentinel** fires — **do not require the tutor to have offered first.** *Same mechanism, wider firing condition.* Files: `tutorSystemPrompt.cjs` + wherever the sentinel is currently gated in `useTutorSession.ts`. **Re-derive the CURRENT gating from the code — do not trust this line's description of it.**

### 2. NCERT PROACTIVE-MENTION PROMPT FIX — **SEQUENCED, confirm the field first**
Once `hasNcertPage` (a boolean per figure option the model receives from `catalogueFiguresForTopic`) **exists**, add prompt guidance so the model **proactively says** *"there's also the real NCERT page for this"* **in plain words a student would understand** — ★ **never ask the student to request it: a 15-year-old will not know the trigger phrase.** **#457 (`084442b`) HAS LANDED** — the catalogue lane's NCERT-page work — so **re-derive trunk and CONFIRM the field actually reaches the model's options before starting.** *A landed PR is not proof the specific field exists; check the code.*

---

# (superseded) Updated: 2026-07-16 (post-PR **#454 — ★★ THE QR LANE IS COMPLETE. The last wire (Check & Improve) is LIVE, trunk `a8be752`, owner BYTE-REVIEWED the pushed diff then LIVE-VERIFIED.** **THE ARC, done — do NOT redo any of it:** **#441** (`9ebb87c`, the channel: Storage blob + Firestore coordination doc, both server-side via firebase-admin; **ONE wire lit THREE surfaces** — CT in-test, CT result, Full Mock — because `ChapterTestUploadPanel` is shared; *wire the shared component, not each page*) → **#443** (`5aaaeec`, hardening + the **live pre-existing** "PDF up to 5 MB" that was **never spendable on EITHER path** — base64 ×4/3 vs `readJson`'s 5 MB cap ⇒ `uploadLimits.ts` @ **3.5 MB**, negative-tested cap assertion) → **#447** (`d99c14d`, QP + HPQ + TopicHub via the shared `SolutionChecker`, `mode="photo"`, QR **inside the upload panel as a sub-mode, never a third peer**) → **#451** (`c132f27`, **the C&I guard that never existed** — not a wrong ceiling, **NO ceiling**: size AND type, all four inputs, both pages, via the shared `checkUploadFile()`) → **#454** (`a8be752`, the last wire: C&I, 1 file +47/−0, **desktop-only**). **#454's shape: `mode={isMultiQuestion ? "document" : "photo"}`.** ★★ **THE FU's OWN INSTRUCTION SAID `mode="photo"` AND IT WAS WRONG-SHAPED** — **C&I is BIMODAL**, the only host so far that is not one shape: multi-question (`isMultiQuestion`, `:756`) = the answers to a **WHOLE PAPER**, one multi-page PDF (the page's own `:1765` comment: the solution upload *"accepts a PDF for BOTH single- and multi-question"*), and `"photo"` there is **precisely** the failure `QrAnswerHandoff`'s `mode` was invented to prevent (its docblock: *"'photograph your answer' makes a student shoot page 1 of a 20-question mock and walk away believing they are done"*); single-question = the photo IS the answer. `isMultiQuestion` settles on the **QUESTION** upload's detection, **BEFORE** the answer upload is reachable ⇒ **no race, no undefined-mode window.** Owner live-verified **the multi-question PDF-leading copy** — the page-1 trap cannot happen. **Mobile `CheckImprove.tsx` deliberately UNTOUCHED** — `QrAnswerHandoff` → `useIsDesktop()` → **null <1024px** ⇒ a QR there could never render; **a QR on a phone is meaningless, the camera is already there.** Mobile got #451's guard and no QR. **Reset is STRUCTURAL** (`!imageBase64` gates the mount ⇒ delivery unmounts + cancels polling, `clearImage` remounts fresh `idle`) — no new reset code, in #447 or #454. ★★ **THE TWO LESSONS THIS ARC EARNED — apply to EVERY future FU, not just QR: (1) CARRY THE QUESTION FORWARD, NEVER THE EXPECTED ANSWER.** Two-for-two in this ONE lane: *"look for a THIRD copy of the 5 MB constant"* (**there was none — and that was the CORRECT result of a REAL bug**: its SHAPE was *no guard at all*; run the check literally ⇒ find nothing ⇒ report *"C&I is clean"* ⇒ **close a live bug as a pass**) and *"use `mode="photo"`"* (C&I is bimodal). **NEITHER was careless — both were TRUE WHEN WRITTEN and had since ROTTED.** ★ **A stale instruction is worse than none: it looks like diligence.** ⇒ **strike a spent check IN PLACE** — a grep landing on the old line is exactly how it gets re-run. **(2) CHECK WHAT THE ACTUAL HOST RENDERS, NOT THE SHAPE OF THE LAST WIRE YOU BUILT.** **#447 needed MORE** state than a naive copy (the CT panel's 2 fields would have dropped a QR-delivered **PDF** into SolutionChecker's `!isPdf`-gated `<img>` and rendered it **broken** — `capture` only HINTS at the camera, the phone's picker keeps `accept="...,application/pdf"` in EVERY mode); **#454 needed LESS** (C&I has no `<img>` preview and 3 fields ⇒ #447's five-field tuple would have added state nothing reads). **Both wrong directions are avoided the same way.** **★★ NEXT FROM THIS LANE: NOTHING — IT IS CLOSED.** Remaining, none of it in this lane's hands: **[FU-QR-STORAGE-LIFECYCLE]** (owner infra — 24h lifecycle on `qr-uploads/`, console/gsutil not code) · **[FU-GRADER-5MB-COPY]** + **NEW [FU-GRADER-COULDNOTREAD-REASON]** (the "Couldn't read" chip is ONE generic message for illegible/mismatched/corrupted because the grader returns only a **boolean** with no reason code ⇒ a refusal a student cannot act on; **both are the FORBIDDEN `checkSolution.cjs` ⇒ ONE batched owner-approved pass**, owner-found live-verifying #454, **not a regression**) · **[FU-UPLOAD-GUARD-CONVERGE]** · **[FU-QR-CI-QUESTION-PHOTO]** (would need its OWN `mode` decision) · **[FU-CI-DROPZONE-PDF-COPY]** ("PNG or JPG" **understates** its own PDF support — the *inverse* of the 5 MB lie). **BRANCH CLEANUP: the owner does ONE sweep** of 6 branches + 4 worktrees when ready — not piecemeal, **never auto-approved (§3)**. **LIVE LANES (file-disjoint):** tutor QP-record read (`pages/tutor/tutorRoundTrip.ts` + `useTutorSession.ts`) · a content-only lane (`handoff/curation/*`) · Fable bank expansion.)
# _Superseded header (post-PR #451):_ Updated: 2026-07-16 (post-PR **#451 — CHECK & IMPROVE: THE UPLOAD GUARD THAT NEVER EXISTED, trunk `c132f27`, owner BYTE-REVIEWED the pushed diff then LIVE-VERIFIED.** **PR 1 of 2**; 3 files (`uploadLimits.ts` +70 · `DesktopCheckImprovePage.tsx` +51/−6 · `CheckImprove.tsx` +54/−6). **C&I had NO client-side upload guard AT ALL — not a wrong ceiling, NO ceiling:** neither page read `file.size`, neither imported `uploadLimits`, and all four inputs went straight to `FileReader`→base64→grader — **live on real students, desktop AND mobile, independent of QR**. **SIZE:** a 10 MB PDF base64'd fine and hit `readJson`'s 5 MB body cap → *"Request body too large"*. **TYPE:** every input declares `accept="image/*,application/pdf"` but the server takes **exactly** `{image/jpeg, image/png, application/pdf}` (`mentorImageSupport.cjs:3`) ⇒ a WEBP/GIF/BMP passed the picker and died server-side. Both = the forbidden **"uploaded, then dead"**; both now refused **at the picker**, naming what is wrong AND what to do, copy+constants identical to the panels #443 fixed. **★ `accept` is a HINT, not a guard** (every OS dialog has an "All files" escape) ⇒ the check must exist independently of it; **#451 changed no `accept` attribute and no server code.** **ALL FOUR sites** — the **question photo rides the SAME request to the SAME body cap** and kills a submission just as dead. **★★ THE LESSON, worth more than the fix: the carried-forward instruction was "look for a THIRD copy of the 5 MB constant" — there was NO third constant, and that was the CORRECT result of a REAL bug.** The bug had a different SHAPE (no guard at all), so running that check literally finds nothing and reports *"C&I is clean"* — **closing a live bug as a pass.** ★ **The question that worked was "what does C&I ENFORCE?", not "does C&I have a 5 MB constant?" — a check that names its expected answer can only confirm or deny THAT answer. CARRY THE QUESTION FORWARD, NEVER THE EXPECTED ANSWER.** **★ Shared helper, not 4 more inline copies:** `checkUploadFile()` lives in `uploadLimits.ts` because that file's own mandate is literally *"THE ONE PLACE … so the number and the words a student reads can never drift apart again"*; **behaviour+copy verbatim from the siblings, duplication not** — reported as a deviation from the owner's "verbatim" instruction rather than done silently; owner byte-verified the claim line-by-line + approved. CT/Worksheet keep their inline copies ⇒ new **[FU-UPLOAD-GUARD-CONVERGE]** (behaviour-neutral; ⚠ their copy is the SOURCE the helper was matched against — keep the messages byte-identical or the "one promise everywhere" property breaks). **★ `checkUploadFile(file, subject)` — `subject` REQUIRED with NO default**, deliberately mirroring `QrAnswerHandoff`'s `mode`: two of the four sites are **QUESTION** inputs, so the siblings' verbatim *"…photo of your answers."* would have told a student to photograph **the wrong thing**. *(Copy-follows-the-host, 3rd occurrence in this lane.)* **★★ The refusal must NOT reuse the grade-failure channel** — desktop's `errorMessage` hard-codes *"No score has been generated. Press Retry to call the grader again."*; a picker refusal never reached the grader ⇒ that sub-line would be a **lie** and Retry would re-run a call that never happened ⇒ dedicated `answerFileError`/`questionFileError` per page, each rendered beside its own input. **★ [FU-SOLUTIONCHECKER-STALE-ANSWERTAB]'s C&I question is ANSWERED: C&I is IMMUNE — do NOT re-check.** Both C&I grade paths are **plain `async function handleGrade()`, NOT `useCallback`** ⇒ no dep array to omit; the only `useCallback` (`loadCiRecords`) never reads `tab`. **That FU is SolutionChecker-SPECIFIC, not a family.** ★ **C&I is safe not by design or vigilance but because it never reached for memoization — SolutionChecker's bug is the price of an optimisation C&I didn't make.** **Two unrequested fixes, flagged not smuggled** (owner byte-reviewed both against the PRE-PR code): `reader.onerror` **silently nulled state with no message** on all four sites (a silent failure inside a PR about honest refusal); and `setImageMime` now takes the guard's **validated** mime instead of a data-URL-prefix derivation with an `|| "image/jpeg"` fallback that could mislabel a file and let it die server-side. **★ OWNER PROCESS POINT — approval of a PLAN is not approval of CODE:** the owner approved the reasoning, then refused to approve the implementation until it was **pushed and readable** (*"my approval so far is of your PLAN, not your CODE"*), then byte-reviewed the real diff — including justifying the mime-fallback claim against the **PRE-PR** file, the only place a claim about what code *used to* do is falsifiable. **Nothing is approved as "done" from a self-report.** **★★ NEXT FROM THIS LANE: [FU-QR-CI-WIRE] (PR 2 of 2) — the LAST wire, DESKTOP-ONLY.** `QrAnswerHandoff` calls `useIsDesktop()` and returns **null <1024px** ⇒ a QR affordance in mobile `CheckImprove.tsx` **could never render** — a QR on a phone is meaningless, the camera is already there ⇒ **mobile gets the guard and NO QR**. Confirmed against the component, not assumed. ⚠ **Do NOT re-run the spent "third 5 MB constant" check.** Then the QR lane closes but for owner-infra **[FU-QR-STORAGE-LIFECYCLE]** + **[FU-GRADER-5MB-COPY]** (forbidden file, own PR). **10th stale-base catch:** docs #450 landed MID-BUILD; rebased onto `13fc1b0` and **re-ran the gates rather than trusting the pre-rebase greens**. ⚠ **#452 (tutor 404 fix) MERGED while this docs PR was being written — the 11th catch, an hour after the 10th.** Product-only, zero overlap; this PR rebased onto **`a9798e7`**. **RE-DERIVE — the live trunk is `a9798e7`+, not `c132f27`.** **BRANCH CLEANUP ON HOLD** at the owner's instruction (§3 — never auto-approved). **LIVE LANES (file-disjoint):** Fable bank expansion · tutor fast-follows (#452).)
# _Superseded header (post-PR #448):_ Updated: 2026-07-16 (post-PR **#448 — TUTOR STAGE 3: THE EXPLANATION PANEL is LIVE, trunk `0e42e16`.** D-TUT-13 complete — **Tutor Stage 1 + 2 + 3 all live.** The tutor could teach trigonometry without ever showing a triangle; now it shows the right diagram or **honestly shows none**. Stage 1 had left a closed `<aside>` scaffold with split/overlay CSS already in place; Stage 3 filled it. Shipped: `ExplanationPanel.tsx` (split desktop / overlay mobile; image · **interactive-as-OFFER** · honest gap; inline "See the diagram" chip + header reopen; `NcertPageModal` wired but **dormant** until a curated `ncertPage` field lands) · `conceptVisualCatalogue.ts` (**exact-match-or-nothing, D-TUT-15** — unknown concept → null, never a substring guess or `concepts[0]`; reuses `getNoteAssetUrl`/`getFiguresForQuestion`/`getAllConceptsList` = the registry **DATA, never its matcher**) · the **`[[figure:<conceptKey>]]` sentinel mirroring `[[offer:…]]`** (the model picks from the topic's **closed curated set**; the server strips + validates against exactly that set ⇒ a hallucinated key yields **no panel, never a wrong figure**; the token is the **stored conceptKey**, a regex-safe slug, because one conceptLabel contains `]`) · **`buildTutorPath`'s OPTIONAL `questionId` seam** (omitted ⇒ byte-identical; the QP lane's call untouched; it also powers D-TUT-14 #2 — an in-play question's real exam figure outranks the generic one, **but only for the ARRIVAL concept**) · **5 of 7 hard gaps** filled as committed `.svg` (`getNoteAssetUrl` already globs svg ⇒ same path as the 66 shipped figures; styled on `tokens.ts` + `NoteGeneratedFigure`'s print-safe palette — no new visual language) · **[FU-TUTOR-BACKLABEL-COUNT] CLOSED**. **★★ THE CATCH THAT SHAPED IT — the curated catalogue's OWN HEADER LIED:** it claims `conceptKey = slugified conceptLabel`, **false for 46/54 rows** (editorial abbreviations: `"Pythagoras theorem (a² + b² = c²)"` → `pythagoras-theorem`, which slugifies to `pythagoras-theorem-a-b-c`). Slugifying the live label to find a key would have **silently blanked 85% of concepts** = **[FU-PROG-TOPIC-KEY-MISMATCH] reproduced in a new lane**. ⇒ lookup on **(canonical topicKey, EXACT conceptLabel) / the STORED conceptKey — never a re-derived slug**. *A header comment describing data is not data — derive the claim against the real module* (same class as the MCQ "34 keys" that were really 13). **★★ D-TUT-16 SPECIFIED BUT DELIBERATELY NOT BUILT:** its AI-diagram cache mirrors `stepSolution.cjs`, which **no-ops in prod** (`DATABASE_URL` unset; `step_solutions` has **no migration**) ⇒ built as specified it would **pass every gate while regenerating an unreviewed diagram per student** — the exact fabrication it exists to prevent. **A green gate that ships silent fabrication is worse than a red one.** The gaps are a **bounded static list** ⇒ authored offline, owner-verified, committed as ordinary rows: no cache, no Postgres, no unreviewed figure reaching a student. *When a spec's mechanism is dead, satisfy its INTENT, not its letter.* **★★ "HARD GAP" ≠ "NCERT HAS NO FIGURE"** — GAPS.md means *nothing fits in OUR catalogue*. Owner-required tracing against the **official 2026-27 NCERT PDFs caught SIX fidelity errors**: esterification said "conc. H₂SO₄" (**NCERT's equation says only "Acid"** — conc. H₂SO₄ is Activity 4.8's reagent) **and it is REVERSIBLE** (drawn one-way); functional groups used **`>C=O` / `–X (F,Cl,Br,I)` — NCERT Table 4.3 writes NEITHER** (only —Cl/—Br + 4 oxygen classes, never F/I); atmospheric refraction **has TWO real NCERT figures** (10.9 + 10.10, p168) where a flat-horizon sketch had been **invented**; tangent length — **NCERT never writes ℓ=√(d²−r²)**, it states `PQ² = OP² − OQ²` (Remark p149); scattering's rule is **particle-SIZE** based with reddening-of-the-Sun only a passing clause (no subsection, no figure); area recap — the reprint **DELETED** that review section. ⇒ **3 TRACED vs 4 ORIGINAL, each labelled** — *"NCERT drew it" and "we drew it" are different claims and must never be framed the same.* **★ NCERT TRACE METHOD (reusable):** local PDFs at `Desktop\NCERT Books\{Mathematics,Science} class 10\_unzipped\` use the **OLD 2018-19 numbering — MAP BY CONTENT** (`jemh110`=Circles p144-153 · `jemh111`=Areas Related to Circles p154-160 · `jesc104`=Carbon p58-78 · `jesc109`=Light p134-160 · `jesc110`=Human Eye p161-170); **use pymupdf (`import fitz`), pdfplumber is BANNED** (cannot decode CBSE subset fonts); figures are **vector drawings over a full-page raster** ⇒ `get_images()` returns the whole page — extract via **clipped page renders at the figure bbox**. **★ Owner granted a ONE-TIME exact 2-line exception** in forbidden `src/lib/desktop/topicHubContent.ts` (the file returns to forbidden): the area row **RENAMED not retired** → "Radius from a given circumference, diameter or area" (the board deleted the review SECTION but **Ex 11.1 Q2 p158 still tests the SKILL**, and the in-scope formulas literally embed 2πr/πr² — retiring would lose real tested content to fix a *naming* problem; **no "prerequisite folded into an adjacent row" precedent exists**); **`–X` aligned → `–Cl, –Br` but `>C=O` KEPT** (it is **shared student-facing vocabulary** in `carbonCompounds.pack1.ts:259` + `.exemplar.ts:226` — narrowing the hub alone would desync the label from the answers students read; *a shared vocabulary is not one row's to narrow*). **★ `conceptKey` deliberately NOT renamed** — it is **persisted as the figure signal in durable tutor sessions**; renaming a load-bearing identifier because its *display label* changed would blank the panel on live threads. *Separate "what the student sees" from "what a live session already stored".* **★ NEW CI GATE, PROVEN TWICE:** `tutor_visual_catalogue_acceptance.mjs` (plain Node — **vitest is still NOT CI-gated and cannot run on win32, [FU-CI-GATE-VITEST]**) fails on **label drift** vs live boardEssentials, a **missing figure**, or a bad/dup conceptKey; removing a figure → `MISSING NOTES ASSET`, reverting one label → `LABEL DRIFT … the panel would silently blank this concept`. Interactive refs are **warn-only by design** (computed ids aren't literal in registry text; a stale one degrades to an honest gap, never a broken image). **★★ NEW STRUCTURAL CONFLICT CLASS — do not re-diagnose:** #447 and #448 each added an ops script + appended to `test:matrix:all` ⇒ **any two lanes adding an ops check ALWAYS collide on those same two lines. It is ALWAYS additive (keep both scripts, chain both) — never a real collision.** (This was also the 9th stale-base: based on `acf3092`, trunk moved FOUR commits underneath mid-build.) **★★ NEXT FROM THIS LANE (small, now unblocked):** the **last 2 gap figures** — functional groups (adapt NCERT Table 4.3) + radius-from-circumference — now that both labels are settled: author → owner-verify → commit → flip the rows. **[FU-TUTOR-LEGACY-RETIRE] is BLOCKED and its premise was WRONG — those files are NOT dead:** `mentor.cjs` has **3 live routes** off `index.cjs`; `ConceptTeachDrawer` is mounted by `ConceptSpine.tsx:692` + `TopicHub.tsx:1789`; `TeachFlow` by ConceptTeachDrawer. **Only `TutorDrawerV2` is dead** (zero code importers; 6 **ungated** ops scripts read it as text). **`TutorPage.tsx` is NOT an importer — its line 3 is a COMMENT** (the grep-hit-isn't-an-import trap, hit twice in this lane). D-TUT-12 cannot close until the old Topic Hub tutor is retired. Still queued: **[FU-TUTOR-INCHAT-QUESTION-UPLOAD]** (needs the QR channel) · **[FU-TUTOR-READ-QP-RECORD]** · **[FU-TUTOR-SUBREGION-FOCUS]** (deferred indefinitely) · **[FU-TOPICHUB-LENSPOWER-ANCHOR]** (new — lens power is defined in Light ch.9 p157-158 though the row files it under human-eye) · **`<EquationInput>` into the tutor composer** (deliberately deferred — a real composer-UX change; the PR stayed focused). **Owner live-verify:** atmospheric refraction (the 2-panel NCERT trace) + the reactions scheme (the "Acid" vs conc. H₂SO₄ fix). **LIVE LANES (file-disjoint, do NOT start anything new):** Fable bank expansion.)
# _Superseded header (post-PR #447):_ Updated: 2026-07-16 (post-PR **#447 — QR PR-2: SCAN-TO-SEND is LIVE on QUICK PRACTICE + HPQ + TOPIC HUB, trunk `d99c14d`, owner LIVE-VERIFIED on the deployed app (all four checks green).** **ONE file (`SolutionChecker.tsx`, +62/−7), ONE wire, THREE surfaces** — QP + HPQ + TopicHub all render `SolutionChecker`; the #441 channel was reused verbatim, nothing rebuilt. **NOT C&I** (it owns its own upload code; `DesktopCheckImprovePage:1714` is a COMMENT — re-verified true at `d99c14d`). **Seam contract honoured:** `mode="photo"` (one handwritten answer ⇒ the photo IS the answer), attached as a **sibling of the dropzone INSIDE the `answerTab==="upload" && !hasFile && !result` block — NEVER a third peer**; 360px safe **twice over** (two `flex:1` peers unchanged + `QrAnswerHandoff` returns null <1024px so it cannot render there); **sibling not nested** — the dropzone is a `<button>`. **★★ THE REUSABLE TRAP — the CT wire is NOT copy-pasteable: the phone's picker keeps `accept="...,application/pdf"` in EVERY mode** (`capture` only HINTS at the camera, it does not restrict the picker) **⇒ a PDF can arrive in `mode="photo"`**; CT has no preview so its 2-field set sufficed, but `SolutionChecker` has an `imagePreview` branch gated on `!isPdf` ⇒ it needs the **full FIVE-field tuple** (`fileName`/`isPdf`/`imageMimeType`/`imagePreview`/`imageBase64`) or a QR PDF renders **broken** in `<img>` (owner live-verified this exact case). **★ The QR-session reset needed NO code** — `!hasFile` gates the mount ⇒ delivery unmounts (cleanup cancels polling), clearing remounts fresh `idle`; *make the stale state unreachable rather than remembering to clear it.* **`mode` threads to the phone as `variant`, not `mode`** (mint body `{variant}` → coordination doc, defaulting to the SAFER `document` → phone copy + `capture`). **#447 ALSO closed `SolutionChecker`'s own 5 MB copy lie** (it had its **own** `MAX_PDF_BYTES = 5 MB`; now reads `services/uploadLimits.ts`, 3.5 MB, both copy strings derived) — folded in with owner approval because shipping QR@3.5MB beside a picker promising 5MB IS the forbidden "uploaded, then dead". **★★ FRAMING — do NOT record that as a surface #443 "missed":** [FU-QR-SOLUTIONCHECKER-WIRE] was logged **BLOCKED ("do NOT touch until they are out")** because the QP lane owned the file when #443 shipped; #443 correctly scoped to the three host panels then free. **SolutionChecker was the one correctly HELD BACK for PR-2 — the bug living until now is the seam contract WORKING AS DESIGNED.** *A deferred fix landing exactly when its lane opens is success, not debt.* **[FU-SOLUTIONCHECKER-TEXT-XOR-IMAGE] — #445 asked PR-2 to decide it; DECIDED: structurally moot, no data loss shipped** (the send is tab-gated at `:343-344` and QR is reachable only from the upload tab ⇒ a QR image can only be sent from `upload`; typed text is **preserved, not destroyed**). It stays open on its original terms — making text-alongside-image *work* is a grader change. **★★ BUT auditing that gate found a REAL latent bug → NEW [FU-SOLUTIONCHECKER-STALE-ANSWERTAB]:** `handleCheck` READS `answerTab` (`:343-344`) but OMITS it from its useCallback deps (`:404`) ⇒ upload+file → switch to type, type → switch BACK with no further edit → Check **sends the typed text while the screen shows the image** — *exactly* the failure the gate's own comment at `:340-342` says it prevents. **Pre-existing (#436), held out of #447 with owner approval; needs gate-vs-deps reasoning + a NEGATIVE TEST proving it fails pre-fix — a guard that cannot fail is theatre.** *The move that found it: when asked "is X safe?", audit the MECHANISM that makes it safe, not today's output.* **★★ NEXT FROM THIS LANE: [FU-QR-CI-WIRE] — the LAST wire** (C&I: `DesktopCheckImprovePage` + mobile `CheckImprove`, `mode="photo"`; #436 touched both, so check lane-overlap first). **Two owner-approved "assume nothing" checks, both earned the hard way in THIS lane:** (1) **look for a THIRD copy of the 5 MB constant** — SolutionChecker had its own that nobody expected; **do NOT inherit "the lie is gone everywhere" as a fact twice in one lane**; (2) **if C&I has its own tab-gate, check it for the SAME stale-closure shape.** Then the QR lane is closed but for owner-infra **[FU-QR-STORAGE-LIFECYCLE]** (24h lifecycle on `qr-uploads/`) + **[FU-GRADER-5MB-COPY]** (forbidden grader file, own owner-approved PR). **⚠ The 9th stale-base catch happened here:** docs #446 merged MID-SESSION and the branch went stale — it presented as **seven handoff files appearing as DELETIONS, indistinguishable from the §2a collision signature until checked**; verified docs-only, rebased onto `c2db430`. *Every diff surprise on a shared trunk is a real collision until proven otherwise.* **BRANCH CLEANUP IS ON HOLD at the owner's explicit instruction** (CLAUDE.md §3: branch deletion is NEVER auto-approved). **§7 (the PAYWALL PR) remains UN-DISPATCHED** — unchanged by #447; its trap is recorded under the #445 header below and is untouched. **LIVE LANES (file-disjoint, do NOT start anything new):** Fable bank expansion.)
# _Superseded header (post-PR #445):_ Updated: 2026-07-16 (post-PR **#445 — GRADER `objective` FLAG (§2) + ATTEMPT-DEDUP `mode` DROP (§4b), trunk `ad2a9b2`, owner LIVE-VERIFIED on the deployed app.** Two bugs, ONE root: **nothing client-side could tell an objective question from a subjective one** — hence both the "+0 marks" chip AND the attempt double-count; they shipped as one PR. **§2:** the grader has always (PR-348) zeroed per-step marks on an objective question BY DESIGN (the whole 0-or-full mark lives at ANSWER level) but never SAID so, so five sites printed "0 marks / +0" per step under a "Full marks 1/1" header — reading as *the student scored 0 on every step*. One **additive** `objective` field from **BOTH** grader functions (`handleCheckSolution` + `normaliseStructuredResult` — the keep-in-sync pair, **patched together**) → five chip sites **suppress the chip, KEEP the annotation**. **Gated at the VIEW, not grade-time** (stored scorecards froze the old 0s; pre-`ad2a9b2` scorecards carry no flag → old chip, honestly stale, never rewritten). No score change; subjective byte-identical. **★ The flag had to reach FURTHER than the five chips** — through the TYPES they render: `WorksheetQuestionGrade` (`aiClient.ts:407`) + `CiGradedQuestion` + the four print-props builders; the client parse is a **generic passthrough (`handleJsonResponse<T>`) so NO grade-service edit was needed** (mirrors the PR-2 `topicSlug` precedent). *Lesson: trace to the TYPE the renderer consumes, never assume the server response reaches it directly.* **§4b:** `attemptDedupKey` included `ctx.mode` and **★ the key IS the Firestore doc id** ⇒ dedup is **all-time + cross-device** (the 400-entry local ring is only a fast pre-check); a wrong-click then a graded typed answer on the same question minted **TWO permanent attempt docs** and progress counted it twice forever. Dropping `mode` collapses exactly that pair; **the score stays in the key so 0/1 vs 1/1 never collapse**; `mode` still lives in the attempt DOCUMENT (display/analytics). **Owner live-verified all three:** chip gone + annotation kept · 5-mark subjective still shows per-step marks (**the gate did not leak into the subjective path**) · click-wrong-then-grade = **+1, not +2**. **★★ NEXT FROM THIS LANE: NOTHING — it is CLOSED.** **★ THE UNBLOCK: `SolutionChecker.tsx` IS VACATED** — #445 was the last lane holding it; no branch/PR touches it (its only history was #436, already merged), and CI **`lane-overlap` PASSED** ⇒ **[FU-QR-SOLUTIONCHECKER-WIRE] (QR PR-2) is UNBLOCKED and DISPATCHED to a fresh agent.** ⚠ **`SolutionChecker.tsx` line numbers MOVED in #445** (dead banner deleted, chip gate added, `AnnotatedStepCard` gained an `objective` prop) — **re-derive; never trust a pre-`ad2a9b2` line number.** For that agent: one wire still covers **QP + HPQ + TopicHub**, **NOT C&I**; don't disturb the `objective` prop threading; **[FU-SOLUTIONCHECKER-TEXT-XOR-IMAGE] sits directly in its path** (client `hasText && !hasImage` AND the grader's prompt branch — a QR upload sets the IMAGE, so a typed answer is ignored at BOTH layers); real ceiling **≈3.5 MB not 5 MB** (`uploadLimits.ts`); `lazytopper.checkResult.v1.` has **no version bump** across shape changes. **§7 (the PAYWALL PR) remains UN-DISPATCHED**, awaiting its own turn; its **§7.7 test is drafted + PARKED** at `scratchpad/PR2-paywall-7.7-test-DRAFT.mjs` — ★ **the paywall counter counts API SPEND EVENTS; the attempt key counts DISTINCT QUESTION-OUTCOMES. A re-check is a second Gemini call and MUST count again — do NOT dedupe the paywall counter against the attempt key; conflating them under-bills every re-check.** Baseline unchanged: **`recordQuestionAnswered` has NO caller** (the daily counter ticks for nobody); §7's wiring re-arms the gate for the first time, must make the gate **action-level** (block the Check button, never the route — browsing + MCQ clicks are free forever), and must stay **OFF** `subscriptionService.ts`/`AuthContext.tsx`/`featureGates.ts` (the urgent cloud-auth lane owns those). New FUs: **[FU-STEPMARKCHIP-EXTRACTION]** (the five chips are five INLINE re-implementations with no shared component — inline was chosen DELIBERATELY so the diff stayed narrow and did not hold the QR/paywall lanes hostage for a behaviour-neutral refactor; extract `StepMarkChip` in its own PR) + **[FU-BANK-SUBJECTIVE-FORMAT-IN-SECTION-A]** (117 one-mark rows carry a subjective format yet sit at section A ⇒ graded binary 0/full). **LIVE LANES (file-disjoint, do NOT start anything new):** QR PR-2 (dispatched) · Fable bank expansion.)
# _Superseded header (post-PR #441 + #443):_ Updated: 2026-07-15 (post-PR **#441 + #443 — QR DESKTOP→MOBILE ANSWER UPLOAD is LIVE, trunk `5aaaeec`, owner live-verified on the Full Mock result screen.** A laptop student who solved on paper no longer photographs → WhatsApps/emails themselves → saves → uploads: the desktop shows a QR, the phone scans + sends, the file lands in the SAME answer box and **grades exactly as today** (the grader was never touched — QR is a DELIVERY mechanism). Channel = **Firebase Storage blob + a Firestore coordination doc, both written server-side via firebase-admin**; the phone never touches Firebase. **NO rules change / NO deploy step / NO new dep / NO new env var** (admin bypasses both rule sets and no client touches either → the existing deny-alls are correct and protective — do NOT add a rule for `qrUploadSlots` or `qr-uploads/`, and do NOT touch `ncert/`). **Security:** two-token split makes write-only literal — `uploadToken` (in the QR) can only write, `pickupToken` (desktop-only) reads once + destroys; 256-bit, sha256-hashed at rest, single-use, delete-on-pickup, never logged; **mint requires auth so caps are PER-UID — never per-IP** (shared school wifi / carrier NAT would throttle a whole school). **#443** also fixed a **live PRE-EXISTING bug: "PDF up to 5 MB" was never spendable on EITHER path** (base64 ×4/3 ⇒ 6.67 MB vs `readJson`'s 5 MB cap) — a 4-5 MB PDF attached **on the desktop, no QR**, passed the picker and died at the grader; measured true ceiling **≈3.68 MB**, limits unified in `src/services/uploadLimits.ts`, guarded by a **negative-tested** cap-arithmetic assertion in `test:qr:channel` (46/46, in `test:matrix:all`). **★★ THE CREDENTIALS TRAP — do not re-derive: `verifyIdToken` working proves NOTHING about service-account credentials** (it needs only the project id + Google's PUBLIC certs); the deploy log read `credentials: explicit` **only because the key was already set for the pre-existing `[share]` feature**, not because auth implied it. **NEXT FROM THIS LANE: [FU-QR-SOLUTIONCHECKER-WIRE] (PR-2) — BLOCKED until the QP lane vacates `SolutionChecker.tsx` (still mid-flight there; #442 open).** One wire there covers **QP + HPQ + TopicHub** — **NOT C&I** (corrected: C&I owns its own upload code; `DesktopCheckImprovePage:1714` is a COMMENT, not an import). Seam contract: **QR attaches INSIDE the upload panel, never as a third peer** (360px CTA math). Then **[FU-QR-CI-WIRE]** for C&I. New owner-infra **[FU-QR-STORAGE-LIFECYCLE]** (24h bucket lifecycle on `qr-uploads/`) + **[FU-GRADER-5MB-COPY]** (the grader still says "under 5 MB" — forbidden file, own PR). **[FU-FULLMOCK-NO-UPLOAD-PANEL] WITHDRAWN — never file it; Full Mock IS covered.** **LIVE LANES (file-disjoint, do NOT start anything new):** QP-sessions (#442 open) · Fable bank expansion.)
# _Superseded header (post-PR #435):_ Updated: 2026-07-15 (post-PR #435 — **[FU-MATHTEXT-COMMAND-CORRUPTION] CLOSED, trunk `fd57db1`, owner live-verified.** The app's single shared maths renderer (`MathText`, 13 consumers) no longer mangles bare LaTeX commands: the tutor renders cos²A/sin²A as real maths and every consumer surface is unchanged. Fixed BY CONSTRUCTION (protected-span model: scan delims (…) AND […] + command names with balanced args → promote only in the gaps → wrap only what KaTeX proves it can render) — **no lookbehind, so bank content (AB^2, CO_2, cm^2) is byte-identical by construction**. 2 files, zero consumer edits, dead `renderMathInText` deleted. **NEXT FROM THIS LANE: nothing — it is CLOSED.** ★ NEW **[FU-CI-GATE-VITEST]** (fix before soft launch): four vitest suites exist and **none run in CI** — `MathText.test.tsx` (shared renderer), `EquationInput.test.tsx` (equation widget), `tutorRoundTrip.test.ts` (tutor round-trip), `WorksheetPrintDoc.test.tsx` (worksheet print doc); `quality-gate.yml` = root matrix → mojibake → build → ops matrix, no vitest anywhere. Also new: [FU-MATHTEXT-MULTILETTER-BASE], [FU-MATHTEXT-RENDER-GATE-RATIONALE] (do NOT delete `katexCanRender` as redundant). **LIVE LANES (file-disjoint, do NOT start anything new):** QP-sessions (#436, being widened with the fetch fix) · QR desktop→mobile upload · Fable bank expansion.)
# _Superseded header (post-PR #344, kept for context):_ Updated: 2026-07-08 (post-PR #344 — **Progress-Journey ARC · PR-3 per-surface Worksheet HISTORY MERGED, trunk `a4c3eec`.** NEW `components/results/SurfaceHistory.tsx` renders the durable session records (PR-1 store) as a "Your worksheets" section on the WorksheetGenerator BUILD view — **CONSUMES the store read-only** (§3a): C1 rows (code/title/date/score-chip-or-awaiting-pill/four-type dot-strip + honest empty) · C2 `getSubjectProgress` vs-last-time chip (honest-or-silent; subject-level month trend) · C3 tap-row → READ-ONLY `<ResultsScorecard>` re-open (no `perQuestionRef` reconstruction; Download only when local caches resolve). PR-2 files additive (no live-scorecard regression); CT/FM history = deferred seams. 3 self-caught defects fixed (pending-upload no-Download + honest copy). Owner-QA'd. **BUILD LANE IMMEDIATE NEXT: arc PR-4, Me/Progress redesign** (§3b / §4-step-4 — ONE responsive component reads the recent strip + rolled-up before→now; retires the legacy dashboard widgets). SEPARATELY: 3 owner-found worksheet bugs (grader MCQ all-or-nothing + PDF filename + history placement) fix in their own follow-up PR — NOT PR-3 regressions. New FU: [FU-HISTORY-C2-PER-WORKSHEET-DELTA]. _Prior: post-PR #341 — arc PR-2 the Universal `<ResultsScorecard>` MERGED (`8c4c159`), worksheet+QP variants LIVE, CT/FM deferred, presentational §1a._ _Prior: post-PR #338 — arc PR-1 the session-record DATA LAYER MERGED (`d704b1c`): the `sessionRecords/{uid}/records/{code}` store + `progressStore` reader + durable `#NN` + `perQuestionRef`; new Firestore collection → rule `dc73360`._ **CONTENT LANE:** Light is ship-tracked — the trusted-student QC verifies the 230 authored solutions + 52 flagged diagrams from `docs/light-extraction-review-queue.md`; deferred gdrive leftovers (757 AR 25Q, 821 objective 51Q, 2022-23 PYQ residual, CBSE Practise Papers) are a later 1-mark pass; **Electricity extraction starts ONLY on explicit owner go**, reusing the pipeline in `Desktop\Content\extraction\light\`.)
# Base SHA: a8be752  (squash of #454 — this docs PR's base. Re-derive after this docs PR merges — never trust a written SHA. **NOT `c132f27`; that is only #451's own squash SHA.** Re-derive after this docs PR merges — never trust a written SHA. ⚠ **TWO catches in this ONE lane, an hour apart:** #451's branch went stale MID-BUILD when docs #450 landed (**10th**), then THIS docs PR went stale under #452 **while being written** (**11th**) — both product-only/docs-only with zero overlap, both rebased, gates re-run. *That is the NORMAL condition of a shared trunk, not bad luck.* #445's pre-flight caught a handoff written against a tip FOUR commits stale AND a shared checkout that was too; #447's run had docs #446 merge MID-SESSION and go stale underneath it; #448 was based on `acf3092` and trunk moved FOUR commits (#445/#446/#447/#449) underneath it mid-build — the 9th such catch. Its conflict was the now-known STRUCTURAL `package.json` ops-script class: always additive, never a real collision.)

## ⏭️ CURRENT POINTER (as of 2026-07-13 — trunk `a8f36ab`: **#423 FINAL MOBILE-PARITY SWEEP merged + owner LIVE-VERIFIED (360px) — no live route shows the old global brand bar at mobile width; [FU-MOBILE-OLD-HEADER-STRAGGLERS] CLOSED; Exam Trends + HPQ fully ✅ in SURFACE_TRACKER; the launch-board "mobile-parity confirms" item is DONE.** Over #419 bank Batch 11 `69e319d` [bank 8,597; NEXT bank batch = Batch 12 = trigonometry + circles + carbon-and-its-compounds] / #420 C&I PR-3 `cc84ae5` [C&I surface COMPLETE] / #416 C&I PR-2 `a1eaebc` / #412 PR-B-v2 `1228c95`. **Launch spine's next domino remains Home nudge (arc PR-5)**; new non-gating [FU-LEGAL-FOOTER-LINK] + [FU-MOBILE-SHELL-PADDING-STACK])

> **UPDATE 2026-07-15 (#438 OPEN, base `a5691a7`) — BANK-COMPLETION SEQUENCE STARTED. The bank is the LAST critical-path item before soft launch.** Sequence = **#438 MCQ repair (open, awaiting owner byte-review + merge) → then 4 EXPANSION PRs of 3 TOPICS EACH** for the 12 remaining topics (packaging RATIFIED at 3-per-PR; a 6-per-PR proposal was rejected — owner byte-review caught real syllabus errors in 2 of 11 batches that skeptics + gates passed, and diff size is the remaining variable). **NEXT batch = Batch 12 = trigonometry + circles + carbon-and-its-compounds.** Lane record + live per-topic census + all rulings: `handoff/BANK_EXPANSION_LANE_STATE.md` (READ IT — it is the lane's authoritative floor policy, gate stack, skeptic process, and syllabus-anchor process-fix).
>
> - **#438:** [FU-BANK-UNRESOLVABLE-MCQ-KEYS] CLOSED — **13 rows withheld, not 34; ZERO were key-fixes** (every one's OPTIONS are destroyed too ⇒ a key-only repair leaves it unanswerable, and authoring distractors would FABRICATE a PYQ). Bank 8,597 → **8,584**. **Severity claim in the record was FALSE and is corrected: the item silently NEVER SCORES — a correct pick is never marked wrong.** CI landmine cleared; `CBE-S-MAGN-A-001` HOLD + the 168 no-options VSA rows CLOSED as non-defects. Recovery split to **[FU-BANK-MCQ-REEXTRACT]** (pymupdf only — `pdfplumber` BANNED).
> - **✅ REACHABILITY SETTLED — all four surfaces (QP · Worksheet · CT · FM) source `canonicalQuestionBank`. [FU-QP-WORKSHEET-BANK-SOURCING] WITHDRAWN — premise disproven; do NOT re-file.** QP/Worksheet reach it ONE TRANSITIVE HOP below their direct imports (`practiceSetGenerator`/`predictionDataService` → `PredictionCore` → `unifiedQuestionBank` ⊇ the bank), proven by calling the real fns (10/10, 8/8 canonical). **The expansion IS visible to students.**
> - **⚠ [FU-BANK-SCARCE-BAND-MISBANDING] (NEW, pre-launch)** — the owner's live "5-mark Section D / Easy = *Find the value of cosec 60°*" bug is a **CANONICAL BANK ROW** (`TG3-056`): the bank serves faithfully; **the bank is wrong**. **76 MCQ/AR rows sit at section D / 5 marks** (grader clamps 0-or-5; reaches CT/FM Section D) + ~178 under-stepped D/E solutions, over 16 topics. **Own PR(s), class (a) first — NOT folded into the expansion.**
> - **⚠ SYLLABUS RULING — magnetic-effects is RETAINED & EXAMINED (official 2026-27 Unit IV = 13 marks), but Motor / Electromagnetic Induction / Electric Generator are OUT of board-prep authoring** ("assessed only formatively… without adding to summative assessments"). Expect a hard honest-stop on that chapter. **`CLAUDE.md` §5 is STALE — FLAGGED for the owner, deliberately NOT edited.**
> - Also new: **[FU-TOPICMATCHES-SUBSTRING-CONFLATION]** (`circles` ↔ `areas-related-to-circles` — the only colliding pair of 26, and BOTH are in the remaining Maths set) · **[FU-REACHABILITY-TEST-SCOPE]** (step 6 proves bank integrity, never surface sourcing).

> **UPDATE 2026-07-15 (#432, `65fdf85`) — TUTOR STAGE 2 COMPLETE + owner-live-verified (360px).** The round-trip works: durable `tutorSessions/{uid}` session survives close/reopen; Practise → Quick Practice concept-filtered (returns via `practiceInsights`) / Get-marked → C&I (returns via `sessionRecords`), both into the SAME thread; ONE intent-driven CTA via the `[[offer:…]]` sentinel (server-stripped); demonstrations pull a verified bank question. #428 shipped Stage 2, #432 fixed the six preview bugs. **NEXT for the tutor = Stage 3 (explanation-panel visuals) — a SEPARATE dispatch, do NOT start unprompted.** Launch spine's next domino is still Home nudge (arc PR-5). New live tutor FUs: [FU-MATHTEXT-COMMAND-CORRUPTION], [FU-QUICK-PRACTICE-DURABLE-SURFACE], [FU-RETURN-TICKET-CONTRACT], [FU-PRACTICE-COUNT-PASSTHROUGH], [FU-TUTOR-INCHAT-QUESTION-UPLOAD].

> **UPDATE 2026-07-13 (#423, `a8f36ab`) — FINAL MOBILE-PARITY SWEEP merged + owner live-verified.** `isMobileSelfChromedRoute` grew 4 families whose matchers MIRROR `isDesktopShellRoute` (exact `/practice/worksheets` · `/topic-hub*` · `/highly-probable*` · runner regex) and the new route-level `<MobileSelfChrome>` (App.tsx) applies the shared MobileShell avatar header at mobile width — AROUND `RequirePremium`/`PracticeLimitGate`, so premium-upsell/daily-limit states carry the header. 2 files; pages/gates/DesktopShell byte-untouched; desktop chrome byte-identical. Confirm-and-report: /pricing already own-chromed, /profile a redirect alias, all legacy/retire routes have NO live inbound (none chromed). Report: `Desktop/diff/report-mobile-parity-sweep-2026-07-13.md`.

> The header block + "CURRENT BASE" below are STALE (base `a4c3eec`, pre-#363/notes); a full NEXT_ACTION rewrite is part of the owed [FU-HANDOFF-DOC-DRIFT] hygiene pass. Current reality:
>
> - **✅ C&I PR-3 = MERGED (#420, code `cc84ae5`) — [FU-CI-SOLUTION-CACHE] CLOSED; the Check & Improve arc has NOTHING left.** The model-solution cache is LIVE via the owner-ratified SCHEME-FIRST design (pre-flight caught the spec's wrap-point error): keyless SUBJECTIVE questions grade against a student-agnostic solution from the EXISTING `step_solutions` Postgres cache (hash → read → generate-from-question-ONLY on miss → **Gate-2a quality gate, applied at EVERY cache write path** → write-if-pass) injected into the grader's EXISTING marking-scheme slot — same question shares ONE solution across students; interoperates with `/api/step-solution`. Sacred `checkSolution.cjs` diff = +95/−4 deps-injected hooks ONLY (owner byte-review: "textbook-clean"; rules/clamps byte-unchanged; cache failure degrades, grading never blocks). Gate 2b = `POST /api/admin/solution-cache/evict|regenerate`, **`ADMIN_FIREBASE_UIDS`** Bearer allowlist fail-closed → **[FU-ADMIN-UIDS-DEPLOY-ENV]: set the env on the server (Railway) or the endpoints stay safely disabled.** CACHE_VERSION now prefixes ALL hashes (staleness bug fixed). Structurally addresses [FU-MODEL-ANSWER-QUALITY]. **Owner live-verify pending** (repeat-question fast · garbled-not-persisted · eviction · 503-without-env). vitest 62/62 Codespace; CI green.
>
> - **✅ C&I PR-2 = MERGED (#416, code `a1eaebc`) — the Check & Improve surface is COMPLETE desktop+mobile.** All 5 items landed (A per-Q topic via A2 grader-untouched · B counted `N topics` chip + by-topic lens · C PDF solution upload · D mobile parity composing shared services, #437 stub deleted · E `/exam-trends`+`/practice-hub` one-header). Closed **[FU-CI-PERQUESTION-TOPIC]** + **[FU-MOBILE-CI-PARITY]** + **[FU-MOBILE-OLD-HEADER-TRENDS-PRACTICE]**. **The ONLY thing left on C&I = the owner-gated [FU-CI-SOLUTION-CACHE] (PR-3/4)** — the Tier-2 model-solution cache, gated on owner sign-off of its 3 safety gates (server-only writes · mandatory invalidation/quality-flag · store text-never-the-image). Do NOT build it unprompted. New open **[FU-MOBILE-OLD-HEADER-STRAGGLERS]** (11 mobile routes still on the old brand bar — pre-launch cleanup pass).
>
> - **✅ PR-B-v2, the progress ENGINE fixes = MERGED (#412, code `1228c95`) + OWNER LIVE-VERIFIED on the stable link → the Me/Progress Verified cell is ✅ and LAUNCH-DOMINO #3 IS CLOSED (the arc shows REAL data across all four surfaces).** All three engine FUs closed in `progressStore` read-side (grader/App.tsx/rules/src/data untouched): **[FU-PROG-TOPIC-KEY-MISMATCH]** (resolveCanonicalSlug on BOTH sides of every topic compare — 5/26 topics could never key-match; legacy label attempts re-bucket; registry-driven all-slugs regression test) · **[FU-PROG-DATA-COMPLETENESS]** (the UNIFIED graded stream: cloud attempts ∪ record payload marks, deterministic ws:/ct:/fm: id dedup — CT/FM objective Section-A now counts, pre-#403 record-only history healed; C&I records skipped by construction = dual write counts once) · **[FU-PROG-WINDOW-MODEL]** (activity-median split, wider ⊇ narrower; spanDays + isShortSpan → the honest amber short-term label on the Me arc + Topic Hub). Plus the Topic Hub running-accuracy SPARKLINE over the new cross-device `getTopicTrendFromCloud` (real scores from 2 points). Live-verify: Polynomials hub 33.9%→46.9% + sparkline + honest label; Trigonometry honestly empty. **⏭️ THE NEXT LAUNCH-SPINE DOMINO = Home nudge (arc PR-5)** (orient-first convergence + ungraded nudge; reads PR-B). New FUs from #412: **[FU-PROGRESS-PRESENTATION-REDESIGN]** (owner-recorded, LATER presentation-only PR: fold the per-topic trend into the topic HERO card + graphical Me with subject toggle + topic dropdown — do NOT build now) + **[FU-PROG-PRE403-QP-BACKFILL]** (deferred historical QP blob recovery).
>
> - **✅ MOBILE CHROME — app-wide account avatar-dropdown parity = MERGED (#410, trunk `f662fbe`), owner byte-reviewed + live-verified CLEAN.** The mobile header now carries the SAME account menu as the desktop shell, added once in the shared `MobileShell` (mirrors the desktop dropdown; READ-ONLY subscription, no trial activation; same `/pricing?source=account-menu&returnTo=…` URL + logout), and the old global mobile brand bar no longer double-stacks on `/check-improve`, `/intent`, `/practice/worksheets/ready` (added to `isMobileSelfChromedRoute`). Option A reuse: `DesktopShell.tsx` byte-unchanged, new shared pure `utils/accountStatus.ts` helper. **Owner live-verify surfaced a COVERAGE GAP (not a #410 defect): `/exam-trends` + `/practice` still show the OLD global brand bar** → **[FU-MOBILE-OLD-HEADER-TRENDS-PRACTICE]**, folded into C&I PR-2 as item E (reuse `accountStatus.ts`, no fork; + sweep for other straggler mobile routes). New FUs: [FU-DESKTOP-ACCOUNT-MENU-SHARE], [FU-SUBSCRIPTION-AUTOTRIAL-ONMOUNT].
>
> - **BANK-EXPANSION Batch 9 = polynomials +62 MERGED (#411, trunk `9749fc9`) + Batch 10 = pair-of-linear-equations / arithmetic-progression / acids-bases-and-salts +440 MERGED (#415, trunk `ae2b447`, the FIRST 3-topics-per-PR batch).** Batch 9 ABSORBED the sum/product-of-roots (zeros↔coefficients of quadratic polynomials) items as **Class-10 2026-27 CORE** (extract-max A/B/C +13 + D 12→34 + E 10→37, both honest-stop; scope held to quadratic zeros-coefficient only — cubic/division-algorithm/complex zeros excluded). Batch 10 shipped 3 topics on ONE branch/wire/PR (per-topic discipline unchanged): PLE +163 (D 29→77 · E 16→81, incl. a reducible-to-linear pack +30) · AP +114 (D 20→72 · E 28→70, AP only no GP) · ABS +163 (D 27→63 · E 12→72, qualitative Class-10). **BOUNDARY CORRECTION (owner):** "equations reducible to a pair of linear equations" (1/x=p, 1/y=q) is IN the CBSE 2026-27 syllabus — the main sweep wrongly excluded it; added on-branch; a proposal to add it to `syllabusGuard.ts` was **WITHDRAWN → syllabusGuard UNTOUCHED** (Cross-Multiplication Method stays OUT). Skeptics dropped 16+3 twins + fixed a chem MCQ collision. Owner byte-review CLEAN on both. **Bank → 8,282; 11 distinct topics done; 15 remain (8 Maths + 7 Science).** New FUs: [FU-AP-BANKED-GP-ITEM], [FU-ABS-WASP-STING-ALKALINE]; [FU-SYLLABUS-GUARD-PLE-REDUCIBLE] WITHDRAWN.

> **UPDATE — Batch 11 = triangles + coordinate-geometry + metals-and-non-metals +315 MERGED (#419, trunk `69e319d`, the SECOND 3-topics-per-PR batch).** triangles +127 (294→421: extract 18 A/B/C + authored D 44 + PROOF 20 [7 D-weight + 13 C-weight] + case-E 45; scarce D 40→91 · E 23→68) · coordinate-geometry +67 (232→299: extract 7 + D 13 + E 47; thin, D honest-stop at 28) · metals-and-non-metals +121 (299→420: extract 45 + D 28 + E 48; D 32→60 · E 10→58). **BOUNDARY PRECEDENTS (owner-verified 2026-27):** internal ANGLE-BISECTOR THEOREM (BD/DC=AB/AC) is OUT ("proof of various theorems" trimmed from Triangles) → 2 D items dropped, BUT PF-015 (corresponding bisectors of SIMILAR triangles proportional via AA) KEPT (in-syllabus similarity, not the deleted theorem); coordinate-geometry AREA-FROM-COORDINATES stays OUT (guard-banned, ~28 dropped); metals Periodic Classification (Ch5) OUT — syllabusGuard NOT edited. 3 skeptics dropped 9; tsc caught 8 invalid `format` strings. Owner byte-review CLEAN. **Bank → 8,597; 14 distinct topics done; 12 remain (6 Maths + 6 Science = exactly half). ⏭️ NEXT batch (Batch 12, 3-per-PR) = trigonometry + circles + carbon-and-its-compounds** (2 Maths + 1 Science, interleaved). Regenerate the per-topic census from a fresh dump vs the 8,597 bank.

**⏭️ (superseded) NEXT batch (3-per-PR, continuous run) = triangles + coordinate-geometry + ONE Science (metals-and-non-metals OR carbon-and-its-compounds).** **CONTINUOUS-PUSH:** the lane is at a CLEAN BOUNDARY — a fresh Fable window resumes straight from `handoff/BANK_EXPANSION_LANE_STATE.md` + the task file (regenerate the per-topic census from a fresh dump vs the CURRENT bank; anchor every syllabus call to official CBSE 2026-27 + live `syllabusGuard.ts`, NEVER memory/prior-year; per-topic discipline holds inside the 3-topic bundle). Keep shipping 3-topic batches per PR until all remaining are done.
>
> - **CHAPTER TEST BALANCED PYQ+FRESH MIX = MERGED (#397, trunk `6db7f1d`) — [FU-CT-BALANCED-MIX] CLOSED.** The CT now sources each section (A–D) through the SHARED `drawBalancedSet` (the FT helper, reused verbatim), so a CT paper deliberately mixes real PYQs with fresh authored/extracted questions (~50% PYQ, honest fallback for thin/zero-PYQ topics). SOURCING-ONLY: paper shape/marks/grading/scorecard/numbering + the `MIN_TEST_QUESTIONS` honest gate byte-identical; seed in-blueprint so `ChapterTestPage.tsx` untouched; exactly 2 files. **Owner live-verify pending** (visible PYQ+fresh mix; thin-PYQ topic still a full valid paper). **Surfaced two bank/test FUs (NOT this PR):** [FU-BANK-UNRESOLVABLE-MCQ-KEYS] (34 MCQs bank-wide whose key matches no option → unscorable in CT/FT Section A; **before-launch scoring-correctness fix**, bank lane; full id-list in OPEN_QUESTIONS) + [FU-FM-BLUEPRINT-TEST-SEED-LUCK] (relax the FT test's strict key assertion). CT is now section+concept+four-type + chrome-less full-screen + balanced-sourced → ready to flip live at `MockViewGate` at the owner's discretion.
> - **CHECK & IMPROVE = a first-class SessionSurface (#395, trunk `e33b9d3`) — C&I PR-1 MERGED, owner byte-reviewed CLEAN.** Every graded C&I session now writes a durable `sessionRecords` record (idempotent on the durable cross-device `CI-{S}-{TOK}-{NN}` code — `lt:ci-multi-seq` retired), carries `topicSource` provenance (confirmed/inferred/mixed; **bank-matched RESERVED-not-emitted** — no bank-match path exists; never wire a fake matcher), opens the 5th `<ResultsScorecard>` variant (shell zero-line-diff), and has a "Your checked papers" overlay history (locked CT card shape; MIX = plain "Mixed topics" chip, no fabricated count). Detection/correction/MI byte-intact. Closes [FU-CI-SCORECARD-VARIANT] + [FU-CI-DEVICE-LOCAL-SEQUENCE]. Remaining C&I arc: PR-2 per-question topic → PR-3/4 solution cache (owner 3-gate sign-off).
> - **✅ PR-B, the progress memory layer (launch-blocker) = MERGED (#403, `894ef6a`).** The cross-device, multi-rung windowed ENGINE is LIVE: `getWindowedProgress(uid, window, scope?, nowMs?) => Promise<WindowedProgress>` (progressStore) — the ONE aggregation arc PR-4 + scorecards consume (`WindowedProgress = { window, subjects[], topics[], concepts[], sections[], mistakeTypes[], activity, mistakeLog }`; `RungTrend = { key, label, before, now, delta, sampleBefore, sampleNow }`), honest-or-silent per rung, over the durable streams honoring uid. subject/topic marks = attempts ONLY (no double-count); concept/section bank-matched only; mistake-type = composition share over fully-graded only (adversarial review caught + fixed a pending-record rate fabrication); no rollup, `firestore.rules` untouched. The desktop Me arc (`ProgressWindowArc`) reads it. **Owner byte-reviewed CLEAN + merged.**
> - **✅ arc PR-4, the Me/Progress redesign = MERGED (#408, code trunk `25c3cd7`), owner byte-reviewed CLEAN.** The CONSUMPTION layer over PR-B is DONE, desktop + **mobile**: new `pages/mobile/MobileMePage` retires the legacy Streak/XP hero (`pages/app/Me` un-routed for PR-G) → **[FU-MOBILE-ME-PROGRESS-PARITY] closed**; the shared responsive `ProgressWindowArc` now renders every rung (subject/section/topic/concept/mistake-composition, honest-or-silent) on both widths + the honest window empty-state ([FU-PROGRESS-WINDOW-SPLIT-UX] stopgap); `TopicProgressTrend` wires `getTopicProgress` into the Topic Hub → [FU-TOPICHUB-PROGRESS-ARC] wired. Consumption-only (data-layer byte-untouched); careless mark-loss carried forward; BottomNav preserved; trial badge dropped. **✅ RESOLVED: PR-B-v2 (#412, `1228c95`) fixed all three engine bugs + owner live-verified → the Me/Progress Verified cell FLIPPED ✅ (see the top bullet). NEXT on the spine = Home nudge (arc PR-5).** Separately: [FU-MOBILE-CI-PARITY] (C&I mobile parity lane).
>
> - **FULL TEST (Full Mock) = BUILT (#387) + FINALIZED (#391, trunk `25257c0`)** — the surface is REACHABLE from the app UI: hub "Full Test" card + DesktopHome per-subject tiles + MI-panel link, all plain-navigating to `/full-mock/:grade/:subject` (**MockViewGate the ONLY gate**; every old-engine /exam-simulation//mock-builder entry retired). Cross-device upload-later CLOSED (`services/fullMockPaperStore.ts` — text-only snapshot under the existing sessionRecords rule, firestore.rules byte-untouched; verbatim honest fallback for true misses). Title-case display fallback + scorecard-header comments fixed. **Owner live-verify on the stable production link pending** (`report-ftfinalize-build-2026-07-13.md` §7) → flips the FM Verified cell. Bank-expansion merged in parallel: #381/#384/#385/#388/#393/**#396** (assembled **7,534**; scarce floor ≥75 distinct, honest-stop; **NEXT recommended = chemical-reactions-and-equations** per `BANK_EXPANSION_LANE_STATE`; ~20 topics remain). New FUs: [FU-RETIRE-EXAM-SIMULATION-LINKS] + [FU-VITEST-PREEXISTING-FAILURES].
>
> - **NOTES SURFACE COMPLETE** — all 26 canonical topics specced + audited (batches #365/#368/#370/#371/#372); clickable NCERT page-cites LIVE + owner-verified (#375 offset map + owner-hosted PDFs). Fable notes content lane is DONE — no longer "parked".
> - **Part A of the current task, [FU-LEDGER-CLICKABLE-CITES] (PR #376), IN REVIEW** — source-ledger `p.N` made clickable; awaiting owner merge (do NOT self-merge the product PR).
> - **Chapter Test = BUILT + MERGED (#374, `e54ab8c`), owner live-verified** — the legacy `ChapterTestPage` rebuilt to the locked spec (two-phase grading, native canonical sourcing, `<ResultsScorecard>` chapter-test variant live, `CT-{S}-{TOPIC}-{NN}`); **behind `MockViewGate`**. **Fast-follow before the gate flips — BOTH SHIPPED in #380 (`5bd148c`):** [FU-CT-CONCEPT-LENS] (subtopic marks-lost lens, derived-at-render) + [FU-CT-HEADER-UNIFORMITY] (chrome-less full-screen via `isBareFullScreenRoute` — the chrome was the NON-shell navbar, so `DesktopShell` byte-unchanged). **CT is ready to flip live at `MockViewGate` at the owner's discretion.** New open [FU-RETIRE-OLD-GLOBAL-HEADER] (product-wide legacy-header retirement, later).
> - **IMMEDIATE NEXT (owner-picked):** the CT fast-follows are DONE (#380); the **Full Mock rebuild is DONE + FINALIZED** (#387 + #391 — built, LINKED, cross-device closed; see the bullet above). Remaining: (1) **Bank extraction / expansion** — 6 batches merged (#381/#384/#385/#388/#393/#396; assembled **7,534**; ≥75-distinct scarce floor + honest-stop; **NEXT = chemical-reactions-and-equations** (recommended) per `BANK_EXPANSION_LANE_STATE`; ~20 topics remain, lane at a clean boundary for a fresh window); case-based is a Fable AUTHORING lane, not extraction. (2) **Me/Progress redesign (arc PR-4)** — now the surface critical path. (3) **[FU-CT-BALANCED-MIX]** — ✅ DONE (#397, `6db7f1d`); the CT draw is wired to `drawBalancedSet`, owner live-verify pending.
> - Coordination is LIVE (#366): every PR runs `lane-overlap` (REQUIRED) + `quality-gate`; sequence overlapping lanes, keep branches up to date; owner squash-merges (no self-merge on product PRs).

## CURRENT BASE

Branch: base/approved-thru-437
SHA: a4c3eec
Last PRs: **#344 Progress-Journey ARC · PR-3 — per-surface Worksheet HISTORY (`SurfaceHistory.tsx`: "Your worksheets" list + honest-or-silent vs-last-time chip + read-only stored-scorecard re-open; CONSUMES the store read-only; PR-2 files additive; 3 self-caught defects fixed; owner-QA'd; → `a4c3eec`)** + **#342 Notes biology pilot — Life Processes note-spec (`c9f4177`)** + **#341 Progress-Journey ARC · PR-2 — Universal `<ResultsScorecard>` (extracted from `WorksheetScorecard`; shell + typed 4-surface variant interface; worksheet[byte-identical]+quick-practice LIVE, CT/FM deferred seams; presentational — writes nothing §1a; old `WorksheetScorecard.tsx` deleted; owner live-verified; → `8c4c159`)** + **#305 Worksheet MCQ DETERMINISTIC honesty → step 1 now fully deterministic incl. the objective case (carried `section` client→server + reused `isObjectiveType` in `normaliseStructuredResult`: incorrect objective step → `mistakeType` null regardless of `studentWork`; `handleCheckSolution` byte-identical; [FU-WORKSHEET-MCQ-OBJECTIVE-GUARD] CLOSED; new [FU-MCQ-ANSWER-OPTION-FIELD] + [FU-GRADING-RELIABILITY]; owner live-verified — all-zero buckets every run; → `93f1594`)** + **#302 Worksheet no-working honesty fix → D-PROG-2 / step 1 CLOSED (ported #301 into `gradeStructuredSet`/`normaliseStructuredResult`: worksheet rule 5 + `noWorkingNulled` guard + `rawAdjusted` reconcile; `handleCheckSolution` byte-identical; MCQ residual ~40% → [FU-WORKSHEET-MCQ-OBJECTIVE-GUARD]; owner dual live-verified; → `c5e148d`)** + **#297 Z3 figure-binding golden slice (113 source figures bound → 93 Qs, rendered as `<img>` in the question body + step-mark pill fix; → `449d686`)** + **#295 Worksheet PR-A grade-results redesign (`1a85186`)** + **#291 Worksheet PR-E2b grade loop (`60c5bf9`)** + **#292 Z3 Competency extraction (102 authentic Maths case-based Qs → `competency.z3.ts`; → `b1d3e46`)** + **#289 Note-spec validator gate (`c525b2a`)** + **#282 Notes track Step-1 (`de2a616`)** + **#280 Worksheet PR-E2a (`d065922`) + #283 PR-E2a.1+.2 (`9a080a0`) + #284 PR-E2a.3 (`cfff277`)** + #279 docs(handoff) post-#278 (`883e904`). Earlier: #272 (**Topic Hub PR-C concept tutor "Teach me" flow**; → `d9ba545`) + #273 (docs(handoff) post-PR-C; → `6aa0640`) + #274 (**Topic Hub PR-D final-IA LAYOUT**; → `b57fa79`) + #275 (docs(handoff) post-PR-D; → `acc419b`) + #276 (**Topic Hub PR-E1 — concept-row Practise → Quick Practice + exact mark-band filter + Chapter-test wired + MockBuilder un-route**; → `1de6f3e`) + #277 (docs(handoff) post-PR-E1; → `b4163ef`) + #278 (**CLAUDE.md governance refresh** — worktree rule, matrix de-hardcode, Replit→CI, CBSE 2026-27, verification doctrine + marks-bucket/MockBuilder/MI/syllabusGuard rules; → `f7170ef`)

## ⏭️ IMMEDIATE NEXT — Grading-reliability PR ([FU-GRADING-RELIABILITY]) — cofounder-gated, off `93f1594`
**D-PROG-2 / step 1 is now FULLY deterministic (#305 closed the MCQ residual):** the worksheet grader's subjective AND objective no-working cases are deterministic (empty/whitespace/absent → null + 0 buckets; rawSummary leak → 0; worked-wrong preserved; **wrong objective/MCQ step → null regardless of `studentWork`** via the reused `isObjectiveType` guard in `normaliseStructuredResult`, fed by `section` now carried client→server). Owner live-verified — all-zero mistake buckets every run. **[FU-WORKSHEET-MCQ-OBJECTIVE-GUARD] CLOSED.**
- **The next gap is RELIABILITY, not honesty.** Two issues surfaced from #305 live testing (neither blocks PR-B; the honesty guard is solid):
  - **[FU-GRADING-RELIABILITY] (this PR):** grader temperature `0.15` causes OCR-cascade variance on borderline partial-credit answers, and `couldNotRead` fires inconsistently on legible "Don't know" / explicit non-attempt responses (related to [FU-WORKSHEET-NONATTEMPT-TEXT]). Fix direction: lower/zero the grading temperature, harden the detect/`couldNotRead` path, and consider a `thinkingBudget` so borderline reads are stable run-to-run. **Cofounder hands the full instruction** (its own STEP 0 confirming the temperature/genConfig call sites + the detect path before any code). **Do NOT open its worktree until handed that instruction.**
  - **[FU-MCQ-ANSWER-OPTION-FIELD]:** MCQ *scores* (correct/incorrect) are still non-deterministic because the bank's `finalAnswer` stores answer TEXT, not the option LETTER, so the grader can't do a deterministic string compare of the picked option. The honesty path is fixed; the score path is not. Touches the bank/data shape → likely a `src/data` (gated) lane → its own scoped PR.
- **Sequencing:** the grading-reliability PR first → then the **detect/`thinkingBudget` fix** → then **PR-B** (the durable per-student worksheet record). [FU-MCQ-ANSWER-OPTION-FIELD] slots in when owner authorizes the data-lane change.
- Also tracked (separate PRs): **[FU-WORKSHEET-NONATTEMPT-TEXT]** (explicit "don't know"/non-attempt text — non-empty, guard can't see it; folds into [FU-GRADING-RELIABILITY]), **[FU-WORKSHEET-BANK-ANSWER-POLLUTION]** (~26 files / ~54 strings marking-scheme junk in model answers; content lane).

> **Two parallel queues now exist** — pick per owner: **(1) Bank Expansion** Batch 3 (Triangles + Circles), the IMMEDIATE NEXT below; and **(2) Topic Hub rebuild** — PR-B concept-spine (landed via `c418f59`) + **PR-C tutor flow DONE (#272, `d9ba545`, owner live-verified)** + **PR-D final-IA LAYOUT DONE (#274, `b57fa79`, owner live-verified GOOD)** + **PR-E1 DONE (#276, `1de6f3e`, owner live-verified)** — concept-row Practise → Quick Practice direct + exact mark-band filter + single-pool count fix + Chapter-test button wired + MockBuilder un-routed; **[FU-PRACTISE-CONCEPT-FILTER] CLOSED** → **PR-E2 NEXT** (Worksheet — its own locked spec) → PR-F (Notes + Examiner's-tips content) → PR-G (delete dead old-mobile + the retired MockBuilder/TutorDrawerV2/MentorPanel set), all verified against the FINAL IA committed in #268 (`docs/design/topichub_ia_mockup_FINAL_2026-06-19.html` + the supersession block in `LazyTopper_Learn_Flow_Spec_LOCKED.md`). **Each PR starts fresh in its own worktree.** Two Topic-Hub follow-ups stand apart from the layout/wiring queue: **PR-D.1** (mobile full-screen tutor toggle, a `TeachFlow` change split from PR-D, owner-approved — `TeachFlow` now backs ONLY the one live Topic Hub tutor, so low blast radius) and **[FU-CONTEXTUAL-TUTOR-REBUILD]** (the `/api/mentor` `concept_teach` engine serves a scripted "Ravi Sir/Step N of 5" lesson, not contextual to student input; pre-existing, separate workstream). See OPEN_QUESTIONS + IMPLEMENTATION_ROADMAP for the PR-E…PR-G breakdown.

## ⏭️ NOTES TRACK — next action (as of #282 merged, squash `de2a616`)

### Notes track — next action (as of #282 merged, squash de2a616)
**Decision (settled, owner-approved):** notes ship as a shared React **`<Note spec={…}/>`** component fed by a **structured note-spec** (`notes/specs/<topic_key>.json`) as the single source of truth — NOT standalone HTML. The tutor and PR-F both consume the spec as data. **Step 2 authors specs (JSON), not HTML.**

**Next build order (gated — do not reorder):**
1. ✅ **DONE (#289, `c525b2a`)** — `notes/validate_spec.py` (source-required validator to note-spec **schema v1.1**: rejects unsourced verbatim/example/NCERT-figure; checks `topic_key` ↔ `topics.ts`, banned keywords via `syllabusGuard.ts`, mojibake, third_tab/example `kind` shape, source_ledger count) + the schema-v1.1 doc + the validated `light-reflection-and-refraction.json` reference spec + 5 negative fixtures + self-test. Light VALID; negatives each trip exactly one rule. The gate that makes the ~35-note fan-out safe is now live (and `--json` mode is ready to wire as a `SubagentStop` hook — a later step, not yet done).
2. ⏭️ **IMMEDIATE NEXT — Content PR (under `notes/`):** evolve the kit to `render_note(spec)` (so the preview HTML is GENERATED from the spec, not hand-written); finish Light's figure (base64→WebP into `notes/assets/light/`) + mindmap (D3-JS → `spec.mindmap` tree) lift, replacing the `_TODO` in the Light spec. Validate with `python notes/validate_spec.py --all` before/after.
3. Then in parallel: **PR-F** (`<Note>` component + Topic Hub wiring — cofounder/frontend session, reads `notes/specs`+`notes/assets`, writes `src/`) built on the Light spec, AND **Step-2 spec authoring** (the 4 prototype enrichments → ~35 notes), validator-gated.

**Do NOT start Step-2 generation or PR-F before the kit `render_note(spec)` content PR lands.**

---

## ⏭️ IMMEDIATE NEXT — Bank Expansion P1 **Batch 3 (Triangles + Circles)** when owner authorizes
Batches 1 (AP+Stats+SAV, 60) and 2 (CG+ARC, 45) are DONE + merged. **Batch 3 = Triangles + Circles** — ⚠️ this batch holds the bulk of the
**42 high-mark figure-locked questions** (Triangles 18 + Circles 15 of the 67-item census), so the **[FU-DIAGRAM-RECOVERY]** decision (recover
diagram-dependent Qs vs drop them) converges here — confirm with owner whether to drop-and-census as usual or pair with a diagram pass.
Same recipe per batch: extract verbatim from the Exemplar PDF → syllabus-filter (copy banned list from `scripts/src/syllabusGuard.ts`;
no banned subtopic in Triangles/Circles, but Constructions is its own out-of-scope chapter) → dedup vs repo (by `ncertRef` + content; surface
borderline) → AI step-marked solutions (`[N mark]` summing to marks; finalAnswer cross-checked vs jeep2an.pdf) → new `*.exemplar2.ts` +
register in `canonicalQuestionBank.ts` + add ids to `AI_GENERATED_SOLUTION_IDS` (NEVER edit `predictionTypes.ts`) → gates + Codespaces
vitest (now 11/11 green post-#264) → **STOP for owner solution/fidelity verification; no self-merge.** Then Batch 4 (Trig + Pair-of-Linear-Eq)
→ Batch 5 (Real-Numbers + Polynomials). Reusable tooling: `C:\Users\Chetan\OneDrive\Desktop\diff\exemplar-extraction\`.

## ⏭️ ALSO QUEUED (parallel tracks, owner-authorized separately) — [FU-AITIER-MARKS-MISMATCH] content pass → [FU-AITIER-RANK-DIFFICULTY-HELPERS] → (iii) gated-spelling → (2) MI eval → (3) Stage 3 → Fix B
topicKey audit (i) + Fix A (#242) + Check & Improve auto-detect (#244) + detect-then-confirm (#246) + (ii) "Finish session"
scorecard trigger (#249) + **read-only AI-tier audit (DONE)** + **AI-tier PR1 (#251 — DONE, [FU-MALFORMED-QUESTION] RESOLVED)** +
**AI-tier PR1b pack retags (#253 — DONE, [FU-AITIER-PACK-5MK-SHORT] RESOLVED)** +
**AI-tier PR2a provenance + soft ranking (#255 — DONE, trunk `686f737`, multipliers `1.0/0.6/0.3`, Quick Practice/topic
practice covered, owner live-verify PASS)** + **AI-tier PR2b `pastBoardYear` strip (#257 — DONE, trunk `d6e0e14`, 96 values / 5
files stripped, dedup → score-only, HPQ confidence proven unaffected, `predictionTypes.ts` untouched)** are done. The items below
are **QUEUED but NOT yet authorized** — the owner sends each as its own instruction, branched fresh from `d6e0e14`. Do not start
until instructed.

- **[FU-AITIER-RANK-MOCKS-HPQ] — ✅ DONE (#259, trunk `775ee75`).** Extended PR2a's `SOURCE_MULTIPLIER` (reused, exported
  `getSourceMultiplier`) to **Full Mock** (`unlimitedPaperEngine.weightedSelect` + authentic-first archetype prefill) and **Topic
  Mock** (`topicMockEngine.weightedShuffleByScore`) — per-slot soft demotion, structure-preserving. **⚠️ HPQ was a no-op** —
  `highlyProbableQuestions.ts` is a hand-authored curated bank, never uses `getAllQuestions()`, ZERO AI-pack content → left
  untouched (boundary correction). All AI-bearing surfaces now covered. Codespaces vitest 7/7. Owner live-verify (queued below).
- **(NEXT) [FU-AITIER-RANK-DIFFICULTY-HELPERS] — difficulty-helper surfaces.** `difficultyAwarePractice.ts` +
  `difficultyAutoSuggest.ts` also call `getAllQuestions()` and serve AI at parity, but were out of #259's named scope + authorized
  file list (NOT touched). Apply the same `getSourceMultiplier` demotion to their selection. Owner-authorized, separate, its own
  instruction branched fresh from `775ee75`.
- **[FU-CURATED-26-PROVENANCE] — decision recorded** (the 26 curated inline `2026-…` items stay `authentic`; re-open only if they
  should become a curated/predicted tier).
- **(THEN) [FU-AITIER-MARKS-MISMATCH] — content/marks pass for the 7 quarantined pack items.** `TG3-056, TG3-059, ABS2-047,
  CR2-043, MNM2-037, REP2-039, PR2-018` are SHORT questions wrongly tagged 5-mark (NOT a label problem — PR1b deliberately did
  NOT relabel them). Fix the MARKS (or rewrite the question to match 5 marks), then remove each from `PACK_5MK_SHORT_BACKLOG` in
  `aiTierContentIntegrityGuard.test.ts`. Content-judgment + gated `.pack` edits — owner-authorized, separate.
- **Read-only AI-generated-question-tier audit — ✅ DONE** (`report-ai-tier-audit-2026-06-17.md`). Characterised the tier:
  file-based classification (no per-question `source` field), ~3,684 authentic vs ~3,010 AI in the live pool (~45% AI, ~816
  short of the 4,500 threshold), Q10 = a one-off cross-concept fusion, the 5-mark-"Short" tag defect was systematic, no
  ranking demotion exists, mocks draw from the mixed unified bank. Seeded **PR1 (#251)** + PR1b + PR2 above.

0. **⚠️ PRE-LAUNCH GATE — [FU-DETECTION-META-LAUNCH-FLIP].** Before shipping Check & Improve to students, flip
   `SHOW_DETECTION_META` to `false` in `lazytopper/src/utils/checkImproveDetection.ts`. It is ON now so the owner can see the
   detection machinery (source label etc.) during testing; students must NOT see it. This is the tester-vs-student line — a
   one-line change, but a real miss if forgotten. (It hides only the meta/source label, never the detected values or the
   Change control.) Verify on both desktop + app after flipping.

1. **(i) Read-only topicKey audit — ✅ DONE** (`report-topickey-duplication-audit-2026-06-16.md`). Fix A (#242) shipped the
   **read-time repair** half ([FU-WEAKAREA-EXAMTRENDS-FALLBACK] RESOLVED). **Fix B = the bank-key DATA consolidation to one
   canonical kebab topicKey per topic + a CI guard that fails if a non-canonical topicKey reappears = [FU-TOPICKEY-CONSOLIDATION],
   HELD / authorized-later** (gated `src/data/**` across ~60 files; staged Maths/Science; migration map + guard design in the
   audit report §5). Do NOT start Fix B until owner-authorized.
2. **(ii) "Finish session" scorecard-trigger PR — ✅ DONE (#249, trunk `704dcff`).** Replaced #240's `allDone`-only scorecard
   trigger with an explicit student-declared "Finish session" action; honest on PARTIAL sessions (attempted-only denominators +
   "the M you didn't reach aren't counted"). Owner live-verify PASS (3-of-10 + zero-attempt both honest).
   **[FU-SESSION-SCORECARD-TRIGGER] CLOSED.** Report: `report-finish-session-scorecard-2026-06-17.md`.
3. **(iii) Gated-spelling follow-up — [FU-SPELLING-GATED-REMAINDER].** Owner-authorized separate PR for the ~60
   `src/data/**` + `src/lib/desktop/loginPrompts.ts` rendered "Practise" strings #240 could not touch (gated dirs).
4. **MI eval — [MI-EVAL] check-solution eval set** (40–60 graded answers + tutor fabricated-solution correctness eval;
   launch gate). Gates how hard we lean on AI-estimated grades; unblocks the eval-gated items.
5. **MI Loop Stage 3 — concept-level targeting (eval-gated).** Pass the weak concept/mistake-pattern into
   `generatePracticeSet`'s `conceptKey` (needs MI sub-concept capture + the eval set). = **[FU-DRILL-ENRICHMENT]**.
   Do not start until the eval (step 4) exists.

### MI-loop follow-ups (logged; slot into the batches above)
- **[FU-IMPROVEMENT-CARD]** (the loop-closer deletes the wrong-answer entry at zero, erasing the improvement record →
  record a durable "gap cleared" event before building any improvement/journey card on Me — sequence: durable event FIRST).
- **[FU-WEAKAREA-ALIAS-DISPLAY]** (active-gaps count under-shows for label≠canonical-slug topics; surface/ranking — batch 1).
- **[FU-ATTEMPT-MARKS-ACCURACY]** (marks-weighted Me accuracy; display-only — but touches how accuracy reads, so eval-aware),
  **[FU-ATTEMPT-SR]** (dropped spaced-repetition side-effect — its own decision).
3. **Stage-1 polish follow-ups** (see OPEN_QUESTIONS): **[FU-DRILL-ROUTING]**, **[FU-WEAKAREA-LABEL]**, **[FU-WEAKAREA-CTAS]**,
   **[FU-WEAKAREA-HUB-LIMIT]**. **[FU-ME-REFRESH]** — Me auto-refresh after a grade (still open). **[FU-GRADE-MARKSCALE]** /
   **[FU-GRADE-CONSISTENCY]** / **[MI-EVAL]** — eval-gated grade-quality items.

## ⏭️ IMMEDIATE NEXT — close the Track B gate (live round-trip), then PR2 (harden), then resume Phase-2
INFRA-4/PR1 is **DONE + the backend is LIVE on Railway** (owner-confirmed `stub:false`, Gemini direct-key); grading is no longer
dark in prod. The critical path is now:
1. **[OWNER+COFOUNDER] Track B live round-trip → CLOSE [TRACK-B-GATE].** On the live app: sign in → grade a real answer → confirm
   "Saved to your progress" → mobile Me shows the real mistake mix → desktop Me matches (same uid); plus failed-grade → error.
   Runbook §7 in `report-api-gateway-railway-2026-06-10.md`. Only this pass closes the gate / ISSUE-009.
2. **INFRA-4 / PR2 (harden) — queued.** Provision Postgres + set `DATABASE_URL`; **add `tsx`** (warmup needs it once Postgres is on);
   set `ADMIN_FIREBASE_UIDS` (admin routes 503 without it) + `SESSION_SECRET` (share feature); add rate-limiting; decide warm-pool
   (`WARM_POOL_TOP_UP_INTERVAL_MS` is `0` for a quiet first deploy). **INFRA-4b** claudeClient Replit-proxy rewire = later visuals PR.
3. **Resume Phase-2 responsive divergence** — RESP-DIV-2 (mobile logout) next, then the rest of the punch-list below.

### 1. Phase-2 RESPONSIVE DIVERGENCE punch-list (desktop is source-of-truth; no invented numbers)
Ordered in OPEN_QUESTIONS. Each is its own scoped PR (desktop-leads, mobile-adapts; Option-B grammar):
- ~~**Track A — mobile Me honesty (RESP-DIV-1)**~~ **DONE (#220).** Fabricated −12/−8/−5 + invented weak-topics removed.
- ~~**Track B — mobile Check trust + persistence**~~ **DONE (#222), but verification-gated.** Guard fixed; persistence wired to
  the shared `logMistakes`/`getMistakeLogs` pipeline; mobile Me reads real data. ⛔ **[TRACK-B-GATE]** the successful
  grade→persist→Me round-trip is UNPROVEN until the backend deploy (grading is dark in prod) — verify at INFRA-4 go-live; do not
  mark fully done until then.
- **RESP-DIV-2 (NEXT, functional-HIGH) — mobile has NO logout path.** Add Log out + Manage subscription to mobile chrome / Me page.
- **Topic Hub reconcile** (wire mobile "Learn" to the tutor; label/drop synthetic fallback questions; honest progress vs the
  localStorage "Chapter Mastered" claim) → **Worksheets parity** (mistake-intelligence + multi-topic/full-subject + save +
  Science `stream` field) → **Home real-insights** (firebase-free boundary decision) → **RESP-DIV-3 (cosmetic) trial banner**.
- **Durable cure:** converge mobile Me into desktop Me (one responsive component, one data pipeline) — after Track B.
Owner supplies order confirmation + any frozen design before each.

### 2. Phase-2 clean-branch (later) — execute the marker deletions
#218 marked 46 files `LEGACY-RETIRED` (43) / `DEFERRED-REVIVE` (3) without deleting them. A later clean-branch greps
the markers to delete (retired) / keep (deferred). Also clear the §7 sever residue (MockPaper into the predictive
family; admin-lane back-links; TopicHubHome orphan; dead buildUrl helpers). See OPEN_QUESTIONS.

### 3. Go-live deploy chain (the launch unlock — AI is dark in prod until this)
INFRA-4 backend deploy: deploy `api-server` (runs the `lazytopper/server` gateway as a child) + provision Postgres →
Railway + `/api/*` rewrite in `vercel.json` + rate limiting; INFRA-4b Claude/Gemini client rewiring (Replit-proxy →
direct Anthropic/Gemini key).

### Owner / deploy actions pending (go-live)
- **Admin bootstrap (BLOCKING):** set `ADMIN_FIREBASE_UIDS` to your Firebase uid — the ONLY way admin routes
  authorize now (else 503 in prod).
- **Railway env:** `artifacts/api-server` REQUIRES `VITE_FIREBASE_PROJECT_ID` + `FIREBASE_SERVICE_ACCOUNT_KEY` (or
  ADC) — `requireFirebaseAuth` returns 503 without it.
- **Firebase Authorized domains:** add the prod Vercel domain (Google `signInWithPopup` needs it; email/password does
  NOT). Phone-OTP is unchanged since #214 (the sever touched zero auth files).
- **Google One-Tap (GIS)** follow-up once a Web OAuth client ID (`VITE_GOOGLE_CLIENT_ID`) is provided.
- **[SMS-DELIVERABILITY]** Firebase default SMS sender lands in Android spam (DLT-registered sender / custom provider
  needed; operator lead-time — start early if phone becomes primary). Phone is the fallback; Google/email is primary.

## (the PRODUCT-track sections below remain valid — pick up after the auth migration arc, or in parallel per owner)

## ✅ THE INFRA THAT MATTERED IS DONE — NEXT SESSION PIVOTS TO PRODUCT + THE LAUNCH DEPLOY
Closed this session (see CURRENT_STATE): lockfile fixed (#201), CLAUDE.md corrected (#198), CI LIVE + proven
(#198), de-Replit COMPLETE (#199 + #204 → fully `@replit`-free). CI now gates every PR (pnpm 10.32.1 frozen
install → root matrix 175/175 → mojibake → linux build → ops matrix); human merge gate retained.

### Remaining infra — TRACKED, but NOT blockers to product work
- **INFRA-4 — backend deploy** (THE launch unlock; AI is dark in prod until this): deploy `api-server`
  (runs the `lazytopper/server` gateway as a child) + provision Postgres → Railway + `/api/*` rewrite in
  `vercel.json` + rate-limiting.
- **INFRA-4b — Claude/Gemini client rewiring** (`lazytopper/server/services/claudeClient.cjs` Replit-proxy
  → direct Anthropic API with the owner's key) — lands WITH the backend deploy.
- **INFRA-5** Clerk `pk_live_`; **INFRA-6** Vercel proper build config; **INFRA-7** domain; **INFRA-8**
  check-solution eval set (launch gate).

### Product entry points (pick with the owner)
- **Responsive/mobile-completeness audit** (read-only first) — the product is ONE responsive website, but the
  `src/pages/` desktop/app/mobile split is inconsistent (`mobile/` has only ~5 surfaces). Map every surface ×
  desktop-done/mobile-done BEFORE the redesign roadmap.
- **TopicHub Option-B convergence** — the big surface; locked design specs exist (the next Option-B after
  Exam Trends #184/#190).
- **HPQ Phase 2** (content authoring; supervised brief exists; depends on TopicHub for mastery-loop routing).
- **Notes / formulae / interactives for ~40 topics** (Gemini-generate → owner-validate → TopicHub-render;
  template sign-off gates it).

NOTE: the HPQ Phase 2 / Exam-Trends / Option-B detail sections below are unchanged and still current.

## POST-#196 (housekeeping done; does not change the next HPQ task)
The three long-red ops suites (D38) are GREEN: mojibake 3/3 (re-encoded circles.proof.ts + the second
corrupted file maths.caseBased.ts the diagnosis missed), bank-health 4/4 (stale→retirement guard + orphan
dead-compute deleted), canonical 4/4 (re-pointed to the relocated practiceQuestionBuilder.ts). The
`check-mojibake.cjs` 50-hit scan cap (why the second file stayed hidden, and the local+CI blind spot) is
removed. **NEW tracked follow-up [D39]:** the mojibake guardrail workflow is mislocated under
`lazytopper/.github/workflows/` so GitHub never runs it — relocating + EXPANDING CI (gate the full matrix +
scope-guard, not just mojibake) is a deliberate infra change owed its OWN PR (verify uncapped checker clean
across all trunk first; decide trigger scope). Not blocking the next HPQ task.

## HPQ PHASE 1 — DONE (#194). Consistency + honesty (logic/copy/plumbing only).

HPQ now tells the SAME story as Exam Trends. Tier badges are driven from the locked tiers
(`LazyTopper_LOCKED_ExamTrends_Tiers_2026-06-05.md`) via a single canonical-key→tier lookup in
`getHighlyProbableQuestions()` — **0 tier contradictions (was 11/27); must-crack badge share 74%→42%**.
Dead `deriveHPQConfidence` compute retired (page shows no confidence UI; `hpqConfidence.ts` kept for a
future model). Copy reframed to honest "High-Probability Question Patterns" (representative shape, not a
specific-question prediction; three locked evidence sources named). Plumbing: canonical-key merge dedupes
the duplicate Pair-of-Linear / Metals cards; Science filter fix recovers Human Eye 1→4 and DEV-logs any
future drop. All questions KEPT (re-badge + de-emphasize, never delete). 3 files, +140/−36;
`predictionTypes.ts` frozen. Gates green; pre-existing reds (bank-health/canonical-gen/mojibake) verified
unrelated. Report `report-hpq-phase1-consistency-2026-06-05.md`. Trunk `6d5b6ed`. See CURRENT_STATE top.

## NEXT HPQ TASK — HPQ PHASE 2 (content authoring; gated `src/data/`, owner-validated, PYQ-sourced).

Phase 1 only RE-BADGED. Phase 2 adds/rebalances CONTENT — author from real PYQ sources, owner-validated:
1. **Missing every-year 5-mk Section-D Long-Answer marquee shapes** (the deepest "same story" gap): Trig
   Heights & Distances 5-mk LA; Surface Areas combination-of-solids 5-mk LA; Statistics grouped-median
   5-mk LA; Triangles similarity/BPT proof (Section D); Acids/Bases 5-mk LA; Chemical Reactions 3-mk
   displacement SA. (Maths currently has effectively ZERO valid 5-mk LA HPQs.)
2. **Distribution re-weight toward must-crack:** lift Circles (2) and Heredity (4) to adequate; trim or
   re-tier the over-stacked sets (Pair of Linear 8, AP 6, Metals 12) so volume over-indexes must-crack and
   tapers to good-to-do. (Phase 1 deliberately left volume alone — re-badging only.)
3. **`rn-hpq-4` Section-D/4-mark mislabel** — Section D = 5-mk LA in CBSE; fix the only Maths "Section D"
   item (currently 4 marks, which is why Maths reads as zero valid 5-mk LA).
4. **Backfill 49 competency `solutionSteps`** (the `*-comp-*` entries carry answer+explanation but no
   step-marked working) to the §13 CBSE step-marking minimums per section.
5. **Confidence-model reconciliation** — DEFERRED until a confidence UI is actually designed; re-base
   `compute5SignalScore` on blueprint-weight + 4-year frequency + §4 sub-pattern (so a band can never
   contradict a tier) before any confidence badge ships. See OPEN_QUESTIONS.

## EXAM TRENDS BAND REDESIGN — DONE (#190). Steps 5 + 6 complete.

The Exam Trends surface is now 3 collapsible priority bands (Must-crack / High-ROI / Good-to-do) on the
owner-signed-off locked tiers (`LazyTopper_LOCKED_ExamTrends_Tiers_2026-06-05.md`, transcribed VERBATIM).
The locked doc IS the fresh, scientifically-derived tiering D27 asked for (step 5), and #190 is the band
redesign (step 6). Layout-only Option-B evolution of the ONE component; 1 product file; "Expect:" line on
the 11 must-crack topics only; volatility flag on Trig + Electricity; no fabrication; grammar preserved.
Gates green (tsc, build, verifier, matrix 175/175). scope:guard FAIL = known monorepo path-prefix artifact
(verified not a breach). Trunk `cfb3106`. See CURRENT_STATE top section + SESSION_LOG.

## SYLLABUS-CORRECTNESS ARC — CLOSED (#186 + #188). Gating guard GREEN, matrix 175/175.

The content sweep (#188) deleted the 93-item worklist the corrected guard flagged → gating
`syllabusGuard` exits 0, `test:matrix:all` = 175/175 (incl. #19). Banks: Conversion of Solids ×46
deleted (canonical 6520→6474, spreads intact). Surfaces: EMI/Motor/Generator + Euclid/Frustum ×47
deleted/rewritten across predicted/HPQ/competency/config/trends/topics/topicHubContent + tutor
contracts. Owner decision DELETE-not-retag; blurbs/contracts rewritten syllabus-accurate. The tutor no
longer teaches Euclid's lemma or evolution evidence. See DISCOVERIES D26 (CLOSED) + D31 (deferred
polynomials follow-up).

## IMMEDIATE NEXT TASK — step 7: next Option-B surface (TopicHub concept-spine)

Exam Trends (the FIRST Option-B surface, #184) is now fully converged through its band redesign (#190).
The next track item is the next Option-B surface — **TopicHub concept-spine (+ Formula Sheet / NCERT
Notes)** — using the same template (ONE responsive component per surface; design grammar reused; honest
data only). Note the carried OPEN gate: the Notes/Formula template needs owner sign-off (structure,
granularity, #examples) BEFORE generation. Optional pre-step for #190: capture the 360/768/desktop ×
Maths/Science band screenshots as PR evidence (deferred — owner to request).

## THE SEQUENCE (owner-confirmed; reordered post-#186)

1. ~~Track A PR-1 — tutor wiring~~ DONE (#181 — desktop TopicHub "Learn this").
2. ~~PR B2 — teach-prompt tightening~~ DONE (#182 — LOCKED style; owner live-verified).
3. ~~Exam Trends ranked-list responsive redesign~~ DONE (#184 — FIRST Option-B convergence; merged `93a2674`).
4. ~~Correct + EXTEND syllabusGuard (the RULER)~~ DONE (#186 — corrected to official 2026-27; extended
   to 24 board-prep surfaces; 2 stale doctrine-locks fixed; merged `918b754`). The guard half of D26.
4b. ~~CONTENT SWEEP~~ DONE (#188 — deleted the 93-item worklist; gating guard GREEN, matrix 175/175
   incl. #19; banks Conversion of Solids ×46, surfaces EMI/Motor/Generator + Euclid/Frustum ×47;
   DELETE-not-retag; blurbs/contracts rewritten syllabus-accurate; trunk `e0395fc`). Closes D26.
5. ~~Re-derive Exam Trends priorities FRESH~~ DONE (owner-signed-off composite model + 2 teacher
   overrides → `LazyTopper_LOCKED_ExamTrends_Tiers_2026-06-05.md`; the scientific basis D27 asked for).
6. ~~Exam Trends band redesign~~ DONE (#190 — Must-crack / High-ROI / Good-to-do collapsible bands;
   reuses the merged ranked-list rows; the band replaces the weight-vs-trend Sort toggle; 1 product
   file; "Expect:" line on the 11 must-crack topics; volatility flag on Trig + Electricity; trunk `cfb3106`).
7. **(NEXT) Then the other Option-B surfaces: TopicHub concept-spine (+ Formula Sheet / NCERT Notes) →
   Check & Improve → Me/Progress → Worksheet generator** (each Option B; one responsive component per
   surface; same template as Exam Trends #184).
8. Separate follow-up PRs (not blocking): interactive-handoff fix (`findVisualForConcept` returns the
   WRONG visual — standard-angles showed Height & Distance); mobile-tutor wiring (mobile
   `src/pages/app/TopicHub.tsx` "Learn" is a placeholder → Check & Improve, NOT wired to concept_teach);
   Formula/Notes generation + content-correctness pass; AI cost/rate-limit hardening (launch gate, D25).
5. **Railway deploy** + `vercel.json /api/*` rewrite + rate limiting — the unlock that makes the
   Vercel link's AI features work (ISSUE-009) → hand students the link. At link-time: Clerk
   `pk_test_`→`pk_live_`, DPDP/consent for minors, monetization charge path.
6. **Launch chain (after the redesign + eval set):** check-solution eval set (40–60 graded answers,
   launch gate) + the tutor fabricated-solution correctness eval → Railway deploy + `vercel.json /api/*`
   rewrite + AI rate-limit/cost hardening (D25) → Clerk pk_test_→pk_live_, DPDP/consent for minors,
   charge path → hand students the live link. Deploy ONLY after grading + teaching are reliably GOOD locally.

## SUPERSEDED — old mobile-twin reflow track (replaced by Option B convergence)

The earlier mobile-reflow track (PR A #166 primitives → #168 mobile Home → #170 mobile landing →
#172 Home polish; staged usePracticeHub/MobilePracticePage) built mobile TWINS of desktop pages.
That approach is now SUPERSEDED by the LOCKED responsive Option B (DECISION_LOG 2026-06-03): one
responsive component per surface (desktop-leads, mobile-adapts), retiring both twins. The grammar
primitives (`src/components/grammar/`) and the `isMobileSelfChromedRoute` navbar pattern remain
useful building blocks for the convergence, but new work converges twins rather than forking them.

Remaining staged items (owner picks order & supplies the instruction + any frozen
design before each):
  - usePracticeHub extraction — reusable Practice Hub data/state hook
  - MobilePracticePage — mobile Practice reflow (consumes the hook)
  - (any further per-platform reflows for routes that render a desktop page at mobile
    width — verify render sites; RootEntry-style redirects mean not every site needs it)

Branch fresh from the current tip. Await the instruction (+ frozen art if any) first.

PATTERNS ESTABLISHED (reuse in PR C/D):
- Per-platform split: `isDesktop ? <Desktop/> : <Mobile/>` at the route (App.tsx edit
  permitted ONLY for that minimal branch). RootEntry-style redirects may mean only
  some sites need the switch — verify render sites first.
- Reuse without firebase coupling: lift shared, dependency-free logic into a small
  module (e.g. PR #168's src/lib/desktop/homeDestinations.tsx) imported by both
  variants; do NOT import a heavy page into a light one (pulls firebase into the chunk
  + unit test).
- Grammar primitives: import from `src/components/grammar` (`Card`, `TileRow`, `Pill`,
  `SectionHeader`). TileRow reflow is pure CSS (@media max-width:1023px); `columns` prop.
- Desktop-unchanged proof: keep edits to the desktop component module-level only
  (relocate declarations; never touch the component JSX) and show the diff hunks are
  all pre-component.

NOTE: build gate = `npm run build` (the real Vercel command); the Vercel PREVIEW
check on each PR is a valid pre-merge production-build gate. The false-green
`npx tsc --noEmit` was fixed in #164.

## RENDER-TEST INFRA NOW AVAILABLE (PR #160)

`npm test` in `lazytopper/` runs Vitest over `src/**/*.test.{ts,tsx}` (jsdom,
Testing Library, jest-dom; `window.matchMedia` polyfilled in `src/test/setup.ts`,
overridable per-test via `setMatchMediaMatches`). Every future UI PR (grammar
primitives, Mobile Home, practice-page extraction) MUST ship a real render/reflow
test as proof-of-work. The `scripts/` guard suite (137 tests, node:test runner) is
separate and unaffected — `vitest.config.ts` `include` is scoped to `src/`.

NOTE: the false-green `npx tsc --noEmit` was RESOLVED in #164 — `start:quick` now
runs `npx tsc -p tsconfig.app.json --noEmit && npm run build`, and `precommit:check`
was removed. Use `npx tsc -p tsconfig.app.json --noEmit` (or `npm run build`) for a
real app typecheck.

## BANK STATE

Total questions: ~6,120
  - Authentic: ~3,341
  - AI-Generated: ~2,779
  - Board PYQs: 857 (all 4 main exam years complete)
    214 from 2022-23 (PR #135+#137)
    172 from 2023-24 (PR #147+#148+#150)
    182 from 2024-25 (PR #144+#145)
    193 from 2025-26 (PR #141+#142)
Spreads: 266 (post-PR #150; PR #151 added no new imports)
Test matrix: 137/137 PASS (5 test files)
Retirement threshold: 4,500 (~74.2% reached)

## FILTER + STEP MARKS STATE

All filter chips working (post-PR #151):
  MCQ · Proof (broadened) · Competency · Assertion-Reasoning · Case-based · PYQ toggle
Section A + Remembering competency override active in 3 sites
Our Environment normaliser merged 156 split questions under one topic key
Step-marks guide-only banner removed for canonical bank questions

KNOWN ISSUE (post-#151): Proof filter still catches Section A conceptual
recall questions (subtopic contains "proof" or "identit"). Fix is one line
per file in practiceQuestionBuilder.ts + PracticePage.tsx — see ISSUE-007.

## PYQ EXTRACTION STATUS — COMPLETE

| Year | Maths | Science | Status |
|---|---|---|---|
| 2025-26 (pyqYear 2026) | 42 Qs ✓ | 151 Qs ✓ | Done PR #141+#142 |
| 2024-25 (pyqYear 2025) | 57 Qs ✓ | 125 Qs ✓ | Done PR #144+#145 |
| 2023-24 (pyqYear 2024) | 96 Qs ✓ | 76 Qs ✓ | Done PR #147+#148+#150 |
| 2022-23 (pyqYear 2023) | 103 Qs ✓ | 111 Qs ✓ | Done PR #135+#137 |
| 2021-22 (pyqYear 2022) | 0 | 0 | LOW PRIORITY — Term II format |

All 4 main exam years extracted. P4 phase COMPLETE.

## IMMEDIATE NEXT TASKS (in order)

### Task 1 — Small fix PR: Hindi garbled + Proof Section A exclusion (P0 — before launch)
Branch: fix/remove-hindi-garbled-pyq (fresh, small)
Combines ISSUE-006 + ISSUE-007 in one PR.

ISSUE-006 fix:
  Search all PYQ files for garbled Devanagari patterns and remove offending question(s):
    Select-String -Recurse -Path "lazytopper\src\data\questionBanks\class10" `
      -Include "*.ts" -Pattern "OgHo|_mZ|H\$m|bE 2 sin"

ISSUE-007 fix (one line each in two files):
  Add at TOP of Proof branch in practiceQuestionBuilder.ts (line ~485) and
  PracticePage.tsx (line ~290):
    const qSection = String((q as { section?: unknown }).section ?? "");
    if (qSection === "A") return false;

Validation: 137/137 PASS, TypeScript exit 0

### Task 2 — P5 Sample paper extraction (P1 — pre-launch content boost)
Target: ~200 questions from CBSE sample + preboard papers
Branch: content/p5-sample-papers

### Task 3 — Filter UX redesign (P1 — student vocabulary, 2-layer layout)
Default visible (2 rows):
  Row 1 — Question Style: All · MCQ · Proof · Application & Scenario ·
           Assertion-Reasoning · Case-based
  Row 2 — Marks: All · 1 mark · 2 marks · 3 marks · 5 marks · Case (4 marks)
Toggle: "Board exam questions only" (PYQ)
Advanced (expandable): Difficulty + Source (Authentic / Practice only)
Key renames: "Competency" → "Application & Scenario", Section labels → Mark labels

### Task 4 — API gateway Railway deploy (P0 — AI features 404 in prod)
+ vercel.json rewrite

### Task 5 — Clerk pk_live_ keys switch (P0 — Vercel env var)

## PARKED (do not start yet)

- VSA-format doctrine: 96 questions (90 in B + 6 in A) not covered by the 7 migration rules
- Pack question regeneration with stricter per-section prompts (post-launch)
- K2D → Mistake Intelligence aggregation (post-launch)
- TutorDrawerV2 decision (post-launch)
- 2022 Term II papers (low priority)
- Product PRs (strategyHint button, Show visual fix, Formula sheet) — parked until authentic ≥ 4,500

## PIPELINE SCRIPTS

C:\Users\Chetan\OneDrive\Desktop\diff\fix_section_format_migration.mjs (PR #151)
C:\Users\Chetan\OneDrive\Desktop\diff\add_competency_field.mjs (PR #151)
C:\Users\Chetan\OneDrive\Desktop\diff\fix_canonical_bank.mjs (PR #151)
C:\Users\Chetan\OneDrive\Desktop\diff\probe_section_format.mjs (PR #151 dry-run aid)
C:\Users\Chetan\OneDrive\Desktop\diff\p4s_probe.py
C:\Users\Chetan\OneDrive\Desktop\diff\p4s_extract.py
C:\Users\Chetan\OneDrive\Desktop\diff\p4s_generate_ts.py
C:\Users\Chetan\OneDrive\Desktop\diff\p4s_checkpoint_b.py
C:\Users\Chetan\OneDrive\Desktop\diff\p4s_pyq_reachability.mjs

## LAUNCH TARGET

First week of June 2026 (~12 days from this handoff)
Primary use case at launch: chapter-by-chapter practice + worksheet generation
Filter complexity not needed by students until September (PT1 season)
Full timed mock + advanced filter system needed before October (half-yearly)
