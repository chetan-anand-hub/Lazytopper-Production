> **2026-12-26 (daily; covers 25 Dec + 26 Dec morning merges, written 26 Dec IST) - trunk #2242, #2243, #2245, #2244, #2246 (trunk `f6159c70`) (CLAUDE.md section 10).** **Scope discovered: none new.** **Grading surfaces (section 4a): none touched.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 pricing | PCM pack (`#2246`), marked sample (`#2245`), phone list (`#2243`) | **live** | `[FU-PCM-LIVE-PAYMENT]` |
| Exam Trends (Applied Maths 241) | `#2244` | **live** | search indexing |
| Phone Home | Class 12 link (`#2243`) | **live** | - |
| Sign-in (Google) | first page of a new account (`#2242`) | **live** | `[FU-GOOGLE-FIRST-PAGE-VERIFY]` |

> **2026-12-21 (daily, fourth of the day; one grading fix, written 21 Dec IST) - trunk #2232 (trunk `40cc47be`) (CLAUDE.md section 10).** **Scope discovered: none new.** Grading: Class 12 Physics and Chemistry, Chapter Test and Full Mock (`#2232`), both checked live.

> **2026-12-21 (daily, third of the day; evening close, written 21 Dec IST) - trunk #2230 (trunk `9c57f0f7`) (CLAUDE.md section 10).** **Scope discovered: none new.** Grading: Physics now checked live on two surfaces, Chapter Test (CT-18, 28/33) and Full Mock (FM-01, 36.5/70).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 Physics (042) Test Series | live Full Mock and PDFs checked | **LIVE** | `[FU-PHYS-ECF-INDEPENDENT]`; live re-check, report-issue, tutor link |
| Mistake notebook PDF | - | live, question figures missing | `[FU-NOTEBOOK-FIGURES]` |
| Admin students | give a Test Series free (`#2230`) | **live** | `[FU-ADMIN-GRANT-REVOKE]` |

> **2026-12-21 (daily, second of the day; covers 21 Dec afternoon merges, written 21 Dec IST) - trunk #2226, #2222, #2225, #2223, #2227, #2228, #2224 (trunk `6b24e1de`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** `#2222` changes `rules.cjs` for Physics only and `postprocess.cjs` for Physics and Chemistry papers: Chapter Test and Full Mock (Class 12 Physics) YES, both changes; Chapter Test and Full Mock (Class 12 Chemistry) YES, the server change only; Class 12 Maths and Class 10 NO; Answer Checker single and multi, Worksheet, Quick Practice NO (never stamped examClass 12) (per `#2222` body). Live-verified on Chapter Test CT-18 (28/33, as expected); a live Physics Full Mock is NOT done (harness only): the lane is PARTIAL, not PASS. `#2225`, `#2226`, `#2227` change PDF and download behaviour, no marks.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 Physics (042) Test Series | grader `#2222`; Exam Trends, chips, SEO `#2223`; papers `#2224`; drawings `#2228` | **LIVE** since about 16:20 IST 21 Dec (`TS_C12_PHYS_ENABLED=1`, `VITE_C12_PHYS=1`); 30 chapter tests + 50 full papers; CT-18 checked live | live Physics Full Mock; paid graded-sheet and answer-key PDF; ads; `[FU-PHYS-HELD-ROWS]` |
| Answer key PDF (all subjects) | ticks the option the answer names (`#2225`) | **merged, live** | - |
| Downloads: graded sheet, mistake notebook | PDF makers load early; refresh message after a site update (`#2226`, `#2227`) | **merged, live** | - |
| Exam Trends (Physics) | `/class-12/physics/exam-trends` (`#2223`) | **live** | - |


> **2026-12-21 (daily; covers 20 Dec + 21 Dec morning merges, written 21 Dec IST) - trunk #2192 to #2211, #2215; then #2213, #2218, #2217, #2212, #2214, #2216 (trunk `f3cfd3d4`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** `#2213` adds Physics conventions P1-P13 for `examClass 12` + `examSubject 'physics'` only. Chapter Test and Full Mock: YES, once Physics papers exist (the family is stamped server-side by `#2218`; no paper is pinned today, so no live student reaches it). Answer Checker single (`handleCheckSolution` never stamps the subject), Answer Checker multi-upload, Worksheet, Quick Practice: NO (per `#2213` and `#2218` bodies). Live evals and the live-verify on two surfaces have NOT run: the lane is PARTIAL, not PASS. `#2195` / `#2194` / `#2196` change labels and step text only, no grader rule.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 Physics (042) Test Series (NEW) | infra `#2200`; bank `#2204` `#2207` `#2209` `#2210` `#2211` `#2212` `#2214` `#2215` `#2216` `#2217`; guards `#2206` `#2208`; grader `#2213`; product `#2218` | **DARK**: flags off, no papers pinned, "Coming soon"; bank 5,459 rows | PHYS-PAPERS-1; live grader test on two surfaces; paid golden eval; SEO |
| Test Series tiles | tap opens the test (`#2192`) | **merged, live** | phone live-verify |
| Class 12 paper versions | old versions reopen and grade after a re-pin (`#2193`); published papers cannot be reshuffled (`#2197`) | **merged, live** | - |
| Test Series draw questions (Class 10, Maths, Chemistry) | Diagram / Labels steps (`#2194`, `#2196`) | **merged, live** | - |
| Class 12 Chemistry labels | honest CBQ labels; full papers >= 55% CBQ (`#2195`) | **merged, live** | - |
| Model solutions (answer key, worked solution, graded sheet) | reference diagrams (`#2199`) | **merged, live** | - |
| Admin students | set a student's class (`#2198`) | **merged** | one live admin round trip |
| Paper upload / downloads | QR page 24 pages (`#2201`); download helper + sat-version answer key (`#2203`) | **merged, live** | - |
| Mistake notebook | PDF download on Class 10 and Class 12 surfaces (`#2202`) | **merged, live** | - |

> **2026-12-19 (daily; covers 19 Dec merges, written 19 Dec IST) - trunk #2165 to #2175, #2177, #2178, #2180 to #2186, #2188 (trunk `49abe221`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new** (Class 12 Chemistry is a new product surface, built to the owner's rulings in DECISION_LOG). **Grading surfaces (CLAUDE.md section 4a):** `#2165` adds the Chemistry block for Class 12 Chemistry Test Series only: Chapter Test and Full Mock (`C12C-CT-NN` / `C12C-FM-NN`, server-stamped via `handleGradeWorksheet`) YES; Answer Checker single and multi, Worksheet, Quick Practice NO (no series admission; per `#2165` body). Class 10 and Class 12 Maths prompts byte-identical (its tests). Live-verified on BOTH reached surfaces (CT-01, FM-01). `#2180` / `#2188` are labels only; `#2187` (merged `14d5655`) splits not-attempted counting on all six surfaces (display only; saved records unchanged + optional field).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 Chemistry (043) Test Series (NEW) | grader `#2165`; infra `#2166`; bank `#2170`; product `#2168`; papers `#2172`; chips `#2171`; SEO `#2175` | **LIVE** (`VITE_C12_CHEM=1`), owner purchase, live E2E CT-01 24.5/31, FM-01 59.5/70 | `[FU-SHEET-Q33-LENIENT]`; `#2179` OR choices |
| Class 12 Test Series page | one page with subject tabs (`#2182`); picker parity + taken / not taken colours (`#2174`); sidebar opens current subject (`#2183`) | **merged, live** | - |
| Graded sheet / scorecard / start screen (section labels) | D / E named by contents: Chemistry D case, E long; Maths and Class 10 D long, E case (`#2180`, `#2188`) | **merged, live** | - |
| Test Series start screen (all) | answer key PDF next to "Download this test" (`#2188`); a deploy no longer interrupts a sitting (`#2185`) | **merged, live** | - |
| Reopened Class 12 result / graded sheet | Class 12 header and model answers; reopened answer key; Class 10 pack-access hole closed (`#2186`) | **merged, live** | - |
| Class 12 paper resume | resumes only its own paper (`#2184`) | **merged, live** | - |
| Class 12 sign-up, home, My results | stays in Class 12 (`#2177`); no Class 10 tabs (`#2181`) | **merged, live** | `[FU-C12-TRIAL-UI]` |
| Tutor | `#2167`, `#2169`, `#2173`, `#2178` | **merged, live** | - |
| Scorecard / parent page / Me (not attempted) | `#2187` **merged `14d5655`** | **live-check owed** | `[FU-PARENT-LEFT-INCOMPLETE]`, `[FU-ME-LEFT-BLANK]` |

> **2026-12-18 (daily; covers 18 Dec merges, written 19 Dec IST) - trunk #2162 (trunk `d9b7aeeb`) (CLAUDE.md section 10).** Merge SHA [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** none changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Login (Google) | installed Android app uses the popup, with timeout and phone rescue (`#2162`) | **merged, live, live-verified** | `[FU-GOOGLE-IOS-HOMESCREEN-REDIRECT]` |

> **2026-12-17 (daily; covers 17 Dec merges, written 17 Dec IST) - trunk #2157 to #2158 (trunk `6b84a56e`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** none changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | no empty line after a displayed formula (`#2158`) | **merged** | `[FU-TUTOR-INSIDEMATH-LINEBREAK]` |
| Free study material, daily-question and free-MCQ pages | formula sheets, channels, Test Series links (`#2157`) | **merged, live, live-verified** | - |
| Class 12 pages | text for crawlers that run no scripts (`#2157`); nothing on screen changed | **merged, live** | - |

> **2026-12-16 (daily; covers 16 Dec merges, written 16 Dec IST) - trunk #2147 to #2153 (trunk `11588409`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** no mark, mistake type or grader prompt moved on any of the six. Their saved results are now READ by the tutor as a whole paper.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | quick check visible to the model (`#2147`, `#2149`, `#2150`); one hint then the full answer, whole set / paper on return (`#2148`, `#2152`, `#2153`); nested formulas (`#2151`) | **merged, live, live-verified** | `[FU-TUTOR-RELOAD-PHONE]`, `[FU-TUTOR-EARLY-SEND-LOST]` |
| Quick Practice, Worksheet, Chapter Test, Full Mock, Answer Checker | pages unchanged; their saved record feeds the tutor (`setWork`) | **live** | - |

> **2026-12-15 (daily; covers 14 Dec and 15 Dec merges, written 15 Dec IST) - trunk #2140 to #2143 (trunk `002b6ea0`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** **Grading surfaces (CLAUDE.md section 4a):** none changed; no mark or grader prompt rule moved. The tutor surface moved (below).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | NCERT diagrams inline in replies (`#2140`); figures auto-attach on first explanation of a figure-bearing concept, 14 page-only concepts inline, "See Fig. on NCERT p.N" opens the reader at the page, NCERT Ch button opens at the concept page, Hinglish / multilingual panel wording and line-break fixes (`#2143`) | **merged, live** | `[FU-TUTOR-LIVE-AUTOFIG]` owner live check; `[FU-TUTOR-PANEL-SIDE-HAI]`; production-model Hinglish re-check |
| NCERT chapter picker / hub path | picker lazy, new `config/ncertHubPath.ts` (`#2142`) | **merged, live** | - |


> **2026-12-14 (daily; covers 13 Dec and 14 Dec merges, written 14 Dec IST) - trunk #2118 to #2128, #2129 to #2130, #2132 to #2136, #2138 (trunk `8d127d95`) (CLAUDE.md section 10).** Merge SHAs [git]. **Scope discovered: none new.** The parent report is a NEW surface. **Grading surfaces (CLAUDE.md section 4a):** `#2124` changes which mistakes count as weak (read model, all surfaces that read MI); `#2130` sends working, step marks and mistakeType to the tutor from every scorecard entry point and counts a correct tutor check as won back; no mark or grader prompt rule changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Progress / Me (`/me`, "Progress & results") | final mock-up: merged navy card, waiting strip, Fix these first, Easy marks, Exam technique, Left blank, coverage, This week, My results in-page, Share full report, new-student sample (`#2126`, `#2129`, `#2134`, `#2135`); numbers equal the sidebar MI card; phone swipe rows; "Progress" phone title | **merged, live** | owner phone + desktop check; `[FU-POST-MERGE-REVIEW-2126-2128]` |
| Tutor | working / step marks / notes / mistakeType, NCERT Ch button, honest panel, figure-leak fixes (`#2130`); accurate drawings V6 (`#2133`) | **merged, live** | `[FU-TUTOR-STOMATA-THIN]`; `[FU-TUTOR-HINGLISH-UNTESTED]`; `[FU-TUTOR-OLD-CHATS-LEAK]` |
| Practice (focus banner, timed drill, cross-chapter re-do) | `#2132`, `#2138` | **merged, live** | live check: re-do after a Worksheet and a Full Mock |
| Worksheets, Topic Hub, Full Mock, Chapter Test | "back to Progress" rule with `#section` (`#2132`); paper-scoped ids resolve to the bank (`#2138`) | **merged, live** | - |
| Answer Checker | "Ask the tutor about this" hop (`#2130`); My results rows | **merged, live** | `[FU-AC-TYPED-SLIPS-NOT-RESERVABLE]` |
| Parent report (`/r#t=<token>`, NEW) | private read-only link, no sign-in, 30-day expiry, revoke deletes (`#2136`) | **merged, live**; Scope: **Settling** | `[FU-PARENT-REPORT-TTL]`; owner live check signed out |
| Class 12 checkout, sign-in, after-test analysis | `#2118`, `#2127`, `#2128` | **merged, live** | owner Class 12 purchase tests |
| Shell (sidebar class switch) | `#2119` | **merged, live** | - |


> **2026-12-13 (daily; covers IST merges 12 Dec 09:46 to 13 Dec 05:55, i.e. 12 Dec 04:16 UTC to 13 Dec 00:25 UTC; written 13 Dec IST) - trunk #2074 to #2076, #2089, #2091, #2093, #2095, #2099, #2100, #2103, #2104, #2109, #2112 - dev/class12 #2072, #2078 to #2082, #2084 to #2088, #2090, #2092, #2094, #2096, #2101, #2102, #2105 to #2108, #2110, #2111, #2113 to #2116 (all in trunk via #2112) (CLAUDE.md section 10).** Merge SHAs and times [git]. **Scope discovered: none new.** The Applied (241) scope of the 2026-12-12 block (section 2a) is now built into the Test Series; Class 12 price moved from Rs 1,999 to Rs 1,499 + GST per paper (DECISION_LOG). **Grading surfaces (CLAUDE.md section 4a):** `#2089` option B changes mark rules on every grading surface for new gradings, per its body; `#2099` adds a rescue call on the job path; `#2104` caches the prompt prefix with marks unchanged; `#2101` / `#2102` act on Class 12 questions only (`examClass === 12`, stamped by the server). `#2100` and `#2096` are display and intake only.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 Maths Test Series, Standard (041) and Applied (241) | server `#2078`; pages `#2079`, `#2094`; runner + `sessionRecordsC12` `#2088`; papers `#2077`(in `#2079`), `#2086`, `#2090`, `#2108`; price `#2106`; fair use `#2107`; checks `#2111`; launch `#2112` | **LIVE** (13 Dec 05:55 IST), indexable | `[FU-C12-OWNER-PURCHASE-TEST]`; `[FU-C12-CHECKS-NOTES-2111]`; `[FU-C12-SERVER-FREE-CHECK-FLAG-OFF]` |
| `/class-12/pricing` (new) | both plan cards, working Buy (`#2114`) | **LIVE** | `[FU-C12-ANNOUNCE-NOTES-2114]` |
| Landing page (`/`) Class 12 strip | strip behind `VITE_C12_LANDING_STRIP` (`#2114`, `#2116`) | **LIVE** (flag on) | `[FU-C12-STRIP-LIVE-VERIFY]`; `[FU-C12-STALE-COMMENTS-2116]` |
| `/pricing` Class 12 line + checks wording | `#2114`, `#2109`, prerender `#2116` | **LIVE** | `[FU-PRICING-C12-LINE-390]` |
| Class 12 SEO (6 pages, sitemap, llms.txt) | `#2115` | **LIVE**, indexable | `[FU-C12-INDEXING-SUBMIT]`; `[FU-C12-LLM-VISIBILITY]`; `[FU-C12-OG-IMAGE]` |
| Class 12 grader (rules, consensus) | `#2101`, `#2102` | **LIVE** with the Test Series | `[FU-GRADER-FAC-FALSE-KEY-MATCH]` |
| Page-photo quality warning | `#2096` (+ `#2098`) | **LIVE** for Class 12 Test Series; **off** for Class 10 | - |
| Checks policy (Test Series, packs, Board Pass scorecards; Report a marking issue; admin Marking reports) | `#2109`; Class 12 `#2111` | **LIVE** for new buyers from 13 Dec 03:00 IST; existing Board Pass / Test Series buyers unchanged | `#2109` live verify; `[FU-CHECKS-POLICY-NOTES-2109]` |
| Grading (all classes): option B | `#2089` | **merged, live** | B4 / B5 key-trigger switches off for Class 10 until a live eval |
| Background grading rows | "So far" marks + time line (`#2100`); rescue call (`#2099`); interrupted job ends in a scorecard (`#2076`) | **merged, live**; 24-page upload on (`VITE_PAPER_24_PAGES=1`) | `#2076` live verify |
| Grading cost | context cache on, page subsets off (`#2104`) | **merged, live** | - |
| Downloaded PDFs (papers, free files, paid packs) | lighter watermark (`#2093`); all free PDFs (`#2095`) | **merged, live** | - |
| Checkout in Facebook / Instagram (Android) | copy-first pay sheet; admin unpaid-order reason + browser (`#2103`) | **merged, live** | owner Android Facebook-app check |
| Staging backend / dev-branch CI | `#2074`, `#2075`, `#2091` | **merged** | `[FU-C12-STAGING-CLEANUP]` |
| Class 12 Applied (241) bank | `#2072`, `#2080`-`#2082`, `#2084`, `#2085` | **merged** | - |

> **2026-12-12 (daily; covers IST merges 10 Dec 17:27 to 12 Dec 01:40, i.e. 10 Dec 11:57 UTC to 11 Dec 20:10 UTC; written 12 Dec IST) - #2013 to #2066 - #2068 to #2071 (CLAUDE.md section 10).** Merge SHAs and times [git]. **Scope discovered: YES (one item)**, logged in DECISION_LOG (2026-12-12 block) and in section 2a below: Applied Maths (241) added as a second Class 12 Maths paper; the Class 12 Maths Scope is set to **Settling**. **Grading surfaces (CLAUDE.md section 4a):** no prompt, mark rule, mistake type or clamp changed; `#2017` changes finalisation and display on all six surfaces (call sites per its body; live check owed on Quick Practice + Chapter Test + MI card); Class 12 banks reach no grading surface.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Class 12 shell (`/class-12/*`, Class12Shell, class-aware desktop sidebar) | PCMB registry, lazy route, navy header, Class 12 pill, link to Class 10 (`#2066`) | **merged, live**, `noindex, follow`; Scope: **Settling** | owner live check (`[FU-C12-OWNER-LIVE-CHECK]`); `[FU-C12-PARITY-NITS]`; `[FU-C12-PALETTE-GRADE12]` |
| Class 12 subject picker (`/class-12`) and Welcome Class 12 chip | picker (`#2066`); chip links to `/class-12` (`#2069`) | **merged, live**; Physics, Chemistry, Biology "coming soon" | owner live check |
| Class 12 Maths paper chooser (Standard 041 / Applied 241) | Maths home (`#2066`) | **merged, live**; Scope: **Settling** | the two passes (`[FU-C12-SURFACES-S2B-S6]`) |
| Class 12 Standard Maths Exam Trends (`/class-12/maths/exam-trends`) | data + component (`#2054`), routed and live (`#2069`); "What this is built from" removed | **merged, live** | owner live check |
| Class 12 Applied Maths Exam Trends | dataset ready (`outputs/c12-amath/exam_trends_241.json`), no page | **coming soon** | `[FU-C12-AMATH-TRENDS-PAGE]` |
| Class 12 banks (Standard 6,265; Applied 638 official + 671 authored) | `#2015`-`#2071` | **merged, not served** | serving prerequisites (`[FU-C12-VERIFY-LATEX]`, `[FU-C12-MATHTEXT-6]`, `[FU-C12-FIGURE-SPECS]`, `[FU-C12-CHALLENGE-LEAK]`); `#2072` in flight |
| Class 10 route / URL freeze (CI) | freeze tests (`#2013`); partition for other classes (`#2065`) | **merged** | `[FU-CLOCK-RUN-2067]` |
| Scorecards: Quick Practice, Worksheet, Chapter Test, Full Mock, Answer Checker | honest Not-attempted (`#2017`); down arrow with not-attempted note (`#2018`); board estimate skips mostly-blank papers (`#2019`) | **merged, live** | live check: Quick Practice + Chapter Test + MI card on Home |
| App install (PWA) | manifest + icons, no service worker (`#2014`) | **merged, live** | Android install live check |

### ⚠ §2a - SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-12-12 block, per `CLAUDE.md` section 10)*
The Class 12 Maths Phase 1 plan covered one paper. On 11 Dec (18:46 IST) the owner ruled that Class 12 Maths has two papers, Standard (041) and Applied (241), launched together, each its own one-time pass (Rs 1,999 + GST, separate SKUs). Applied now has its own bank (`#2070`, `#2071`, `#2072` in flight), its own syllabus rulings (A1-A13) and its own Exam Trends page to build. Scope = Settling for the Class 12 shell and the Maths paper chooser until the Applied curriculum entry (`[FU-C12-AMATH-CURRICULUM]`), the Applied Exam Trends page (`[FU-C12-AMATH-TRENDS-PAGE]`) and the two-pass entitlement (`[FU-C12-SURFACES-S2B-S6]`) land.

> **2026-12-10 (daily; covers IST merges 3 Dec 19:38 to 10 Dec 16:17; written 10 Dec evening IST) - #1971 - #1972 - #1981 to #2011 (CLAUDE.md section 10).** Merge SHAs and times [git]. Scope discovered: none recorded in the PR bodies. Cells flipped only where a PR body names the surface; where a PR body does not state it, no cell is flipped.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Selling pages (/pricing compare tables) | Board Pass tick on printable-packs and "practise on paper" rows (`#1972`) | live | none recorded |
| Graded sheet PDF (all seven surfaces) | one shared design (`#2003`); lighter palette pages (`#2006`); real-text PDFs with palette fallback (`#2007`) | merged | owner phone download check (sharpness, first-download wait) |
| Answer Checker (single + multi) | out-of-scope subjects never graded (`#1989`); durable server-written records, "graded while away" notice, "See results" (`#2011`); missing-page box (`#2010`) | merged; `#2011` live check PASS 10 Dec ~17:50 IST [coordinator] | mixed Maths + History paper charge; network-cut and phone-lock MI-once checks |
| Worksheet, Chapter Test, Full Mock (scorecards, persistence) | durable server-written records (`#2009`); missing-page upload (`#2010`); reveal-the-answer (`#2005`); paper's own subject on save (`#2008`); Full Mock "Choose chapters" (`#1993`) | merged | Full Mock missing-page upload live check |
| Quick Practice | "Your sessions" history + graded-sheet download (`#1984`); preset cards start on tap (`#1999`); missing-page upload (`#2011`) | merged | cloud-saved records not built (`[FU-DURABLE-CI-2]`) |
| Important Questions | "My results" saved checks, stored scorecard, graded sheet, by-chapter summary (`#1996`, `#2000`, `#2004`) | merged | cloud-saved records not built (`[FU-DURABLE-CI-2]`) |
| Test Series | paper versions (`#1986`); difficulty labels and filter (`#1992`) | merged | none recorded |
| Practice hub | sessions picker (`#1990`); card and switch fixes (`#1997`) | merged | default-subject live check |
| Grader (all surfaces' scorecards) | science fact-check (`#1981`); scheme scope (`#1987`); 1-mark 0 or full and state symbols (`#1991`); not-attempted never weak (`#2008`) | merged | `[FU-WRONG-MCQ-COPY]`, `[FU-SCORE-PCT-COUNTONLY]` |


> **2026-12-03b (daily, second block; covers IST merges 3 Dec 18:05 to 19:31; written 3 Dec night IST) - #1968 - #1969 - #1970 (CLAUDE.md section 10).** Merge SHAs and times [git]. Scope discovered: none. No grading surface moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Checkout (Board Pass Pay, pack pop-up Buy, pack tile Buy) | signed-out "Forward link to parents" beside Pay (`#1968`, `#1969`) | live | measure `[FU-PARENT-BESIDE-MEASURE]` |
| Selling pages (/pricing, /board-pass, /for-parents, SEO landings) | audit fixes (`#1970`) | live | `[FU-SELL-AUDIT-REST]` |

> **2026-12-03 (daily; covers IST merges 3 Dec 09:24 to 10:51; written 3 Dec evening IST) - #1965 - #1966 (CLAUDE.md section 10).** Merge SHAs and times [git]. Scope discovered: none. No grading surface moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **/cbq-class-10 (head only)** | title + meta description (`#1965`) | **merged, live** | judge CTR ~17 Dec |
| **Free PDF links, free sign-in links (/free-study-material-class-10, /packs, /cbq-packs)** | GA4 events (`#1966`); no visible change | **merged, live** | `[FU-FREE-TRACK-LIVE]` |

> **2026-12-02 (daily; covers IST merges 1 Dec 23:01 to 2 Dec 20:33; written 2 Dec night IST) - #1959 - #1961 - #1962 - #1963 (CLAUDE.md section 10).** Merge SHAs and times [git]. Scope discovered: none. No grading surface moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **/free-study-material-class-10** | new page, 3 free PDFs (`#1961`); chapter PYQs, whole-subject files, channel links (`#1963`) | **merged, live** | `[FU-FREE-SIGNIN-LIVE]` |
| **/packs, /cbq-packs, pack sample links** | mini sample pack behind a free sign-in (`#1962`) | **merged, live** | `[FU-FREE-SIGNIN-LIVE]` |
| **/class-10-crash-course-2027, /cbse-marking-scheme-class-10** | keywords PDF / rubric download (`#1961`) | **merged, live** | none |


> **2026-12-01 (daily; covers IST merges 1 Dec 18:15 to 22:26, i.e. 12:45 to 16:56 UTC 1 Dec; written 1 Dec night IST) - #1952 - #1954 - #1950 - #1953 - #1957 - #1951 - #1955 - #1956 - #1958 - #1949 (CLAUDE.md section 10).** Merge SHAs and times [git]; live reads [coordinator]. Scope discovered: none.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Graded-sheet PDF: Answer Checker (single)** | banded capture (`#1957`); progress + failure line on the scorecard (`#1958`) | **merged, live** | live download (PDF-FEEDBACK-2 desktop copy) |
| **Graded-sheet PDF: Answer Checker (multi), incl. reopen** | same (`#1957`, `#1958`) | **merged, live** | live reopen download |
| **Graded-sheet PDF: Worksheet** | same (`#1957`, `#1958`) | **merged, live** | duplicate error line in WorksheetGradePanel (PDF-FEEDBACK-2) |
| **Graded-sheet PDF: Chapter Test** | same, plus honest line on paper / key / sheet downloads (`#1957`, `#1958`) | **merged, live** | live long-sheet download |
| **Graded-sheet PDF: Full Mock** | same (`#1957`, `#1958`) | **merged, live; Science Mock #10 paper read back, 11 pages inked** | **a long graded sheet on an iPhone** |
| **Graded-sheet PDF: Quick Practice** | same (`#1957`, `#1958`) | **merged, live** | stale error line on PracticePage (PDF-FEEDBACK-2) |
| **Admin Students** | buyer areas by state / PIN, k >= 3 (`#1953`); "Visitors by city" card and "City (approx.)" column (`#1956`) | **merged, live** | read the card after a real visit; `[FU-BUYER-GEO-DIFFERENCING]` |
| **Pricing / pay trust row** (PassCheckout, PacksShop, PackTileBuy) | "Secured by Razorpay · Instant access" (`#1950`) | **merged, live** | none |
| **Checkout sheet / unpaid nudge** | outcome beacon, close on 2nd failure, next-visit nudge (`#1949`) | **merged, live** | owner payment round-trip |
| **/admin/funnel, Purchases** | this-device honesty (`#1954`); click-id CSV (`#1951`) | **merged, live** | `[FU-ADMIN-PURCHASES-TEST-SERIES-KIND]` |

Grading surfaces: the six graded-sheet PDF rows above moved (export and display only). Marks, prompts, mistake types and the objective clamp did not move on any surface.


> **2026-11-30b (daily, second block; covers IST merges 30 Nov 19:00 to 22:00, i.e. 13:30 to 16:30 UTC 30 Nov; written 30 Nov night IST) - #1940 - #1941 - #1942 - #1944 - #1943 - #1945 - #1946 (CLAUDE.md section 10).**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /check-your-answer | answer-first copy, FAQ 8 (`#1940`, `#1943`) | live | none |
| /board-pass | Test Series and PYQs named (`#1942`) | live | none |
| /test-series, /mock-test-class-10, /class-10-crash-course-2027, /for-parents, /contact | answer-first copy (`#1943`) | live | none |
| Important Question of the Day pages | #16-#46 (`#1944`) | live | none |
| topic hubs, notes | meta descriptions 120-155 characters (`#1945`) | live | none |
| shell JSON-LD | sameAs + F6S, Product Hunt (`#1946`) | live | Tracxn later |

No grading surface moved. No scope discovered.

> **2026-11-29/30 (daily; covers IST merges 29 Nov 06:41 to 30 Nov 18:15, i.e. 01:11 UTC 29 Nov to 12:45 UTC 30 Nov; written 30 Nov evening IST) - #1928 - #1931 - #1936 - #1935 - #1937 - #1938 (CLAUDE.md section 10).** Merge SHAs and times [git]; rulings and live reads [owner; coordinator]. Scope discovered: none. **Grading surfaces moved: none** (no prompt, mark, mistake type or objective clamp changed on Answer Checker single / multi, Worksheet, Chapter Test, Full Mock or Quick Practice).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Crash Course 2027 (bonus rows, chips, /class-10-crash-course-2027)** | bonus ladder and landing (`#1928`); free Science sample + buy ladder (`#1938`) | **merged, live** | live downloads once the owner's uploads exist; desktop-UA read |
| **My packs / /board-pass holder section** | CBQ complete books for a paid Board Pass (`#1931`) | **merged, live** | a real Board Pass account downloads both books |
| **/mock-test-class-10, /question-bank-class-10, /sample-paper-class-10, /class-10-crash-course-2027, /cbse-marking-scheme-class-10** | served as islands (`#1935`) | **merged, live** | `[FU-SEO-ISLAND-IDLE-TBT]`; desktop-UA check |
| **/packs, /cbq-packs** | searcher-phrase copy, titles (`#1937`) | **merged, live** | Google Ads landing-page experience re-read; Search Console |
| **Signed-in Board Pass e2e** | accepts any trial-length badge (`#1936`) | **merged** | none |


> **2026-11-28/29 (daily; covers IST merges 28 Nov 15:57 to 29 Nov 00:34, i.e. 10:27 to 19:04 UTC 28 Nov; written 29 Nov early morning IST) - #1833 - #1920 - #1919 - #1921 - #1922 - #1924 - #1923 - #1925 - #1927 - #1926 - #1929 (CLAUDE.md section 10).** Merge SHAs and times [git]; rulings [owner]. Scope discovered: none. **Grading surfaces moved: none in behaviour.** `#1833` changes only the transport of the Answer Checker single-question call (job path behind `GRADING_SINGLE_JOBS`, default OFF; `server/prompts` untouched; no mark, mistake type or clamp change); it reaches Answer Checker single only and is PARTIAL until a live check names Answer Checker single and a second surface.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Answer Checker (single)** | job path for the check (`#1833`) | **merged; flag OFF, so behaviour unchanged** | live check typed + photo with the flag on; a second surface (4a) |
| **Pricing / plan copy; Board Pass / Test Series offer** | no 1 Dec switch, no deadline copy (`#1921`); 3-day trial wording (`#1925`) | **merged, live (trial length from 00:00 IST 30 Nov)** | new-account check after the cutover; prerender drift watch |
| **Checkout / packs buttons** | base + GST (total) labels (`#1926`); in-app guard and order browser class (`#1919`); guest `payment.failed` note (`#1920`) | **merged, live** | live checks (`[FU-28-29NOV-LIVE-VERIFIES]`) |
| **Notes / NCERT / MCQ / QOTD / HPQ / sample-paper pages** | pack cards and Exam practice strip (`#1922`, `#1924`); /sample-paper-class-10 (`#1929`) | **merged, live** | CLS at 360 px; Search Console re-index |
| **Home / public footer / /practice-hub (signed out)** | Exam practice block and footer group (`#1927`); pass-holder Start-here card (`#1923`) | **merged, live; passstart email flag OFF** | live check of the card |
| **Trial** | new trials 3 days from the 30 Nov cutover (`#1925`) | **merged, live** | `[FU-TRIAL-3DAY-REVIEW-NITS]` |


> **2026-11-26/28 (daily; covers IST merges 26 Nov 18:17 to 28 Nov 15:36, i.e. 12:47 UTC 26 Nov to 10:06 UTC 28 Nov; written 28 Nov afternoon IST) - #1892 to #1917 (CLAUDE.md section 10).** Merge SHAs and times [git]; live checks, the ads read and the customer case [coordinator; owner]. Scope discovered: none. **Grading surfaces moved: `#1910` adds a display-only `modelSolution` on Answer Checker single and Answer Checker whole paper (`ci:` worksheetId) only; `#1909` is a UI gate; `#1916` is display only. No grading prompt, mark, mistake type or objective clamp changed on any of the six surfaces. `#1900` commit 2 changes the Basic 402 gate on Chapter Test / Full Mock grades.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Answer Checker (single)** | typed answer of any length; Grade reads the question first (`#1909`); full step-marked solution on the result (`#1910`); line breaks kept (`#1917`) | **merged, live; live PASS** | - |
| **Answer Checker (multi / whole paper)** | `#1910` card via `isAnswerCheckerPaper(worksheetId)`; `#1909` only adds a "upload a photo" message for a typed answer | **merged, live; NOT separately live-verified** | `[FU-AC-SOLUTION-PAPER-LIVE]` |
| **Worksheet / Chapter Test / Full Mock / Quick Practice (grading)** | no grading change; `#1916` hides step marks on objective rows in results; `#1900` commit 2 removes the Basic first-free bypass of the 402 on Chapter Test / Full Mock grades | **merged, live** | live check of the Basic 402 where `LIMITS_ENFORCE=1` |
| **Chapter Test / Full Mock (access)** | signed-out samples open without sign-in and Start is the day's free paper (`#1897`, `#1899`); signed-out wall copy and guest refusal (`#1900`); free / trial open only Test Series papers, 3 a week, view-only downloads (`#1903`) | **merged, live** | fresh-browser live check (`[FU-26-28NOV-LIVE-VERIFIES]`) |
| **Test Series page (/test-series)** | Ask Mummy/Papa under Buy (`#1896`); "Take 1 test free" picker (`#1898`) | **merged, live** | signed-out phone check |
| **Pricing / plan copy** | CBQ Packs 2nd card (`#1895`); Basic copy states no download and no written-answer checking (`#1900`, `#1903`) | **merged, live** | prerender re-capture watch |
| **Checkout (signed-in Board Pass, packs, top-up)** | one order per tap (`#1894`); top-up events | **merged, live (Vercel)** | live double tap; `[FU-ORDER-DEDUP-SERVER-REUSE]` |
| **Packs (CBQ, PDF packs, downloads)** | 14 held rows removed, 20 `-V2` codes (`#1904`); bonus book row (`#1905`); async ZIP build + guest ZIP per chapter (`#1914`); objective answer keys (`#1916`) | **merged, live; bonus row hidden until upload; pack-templates re-rendered at `412ad315`** | `[FU-BONUS-BOOK-UPLOAD]`; a real downloaded key |
| **Tutor** | syllabus by method (`#1908`); composer and bubble (`#1911`); photo (`#1912`); paste (`#1915`); bullets (`#1917`) | **merged, live; live PASS** | trial-account check |
| **Objective-question display (all result surfaces, notes, daily question, CBQ samples, HPQ, answer keys)** | no step marks (`#1916`) | **merged, live** | `[FU-OBJ-STEPMARK-BANK-142]` (data) |
| **Admin / ops** | AI cost write failures logged (`#1893`); `typecheck:test` 6 GB heap (`#1913`) | **merged** | - |
| **Single-question grading as a job (`#1833`)** | refreshed onto trunk; flag default OFF | **in progress, not merged** | `[FU-GRADING-SINGLE-JOBS-1833]` |

> **2026-11-26 (daily, second part; covers IST merge 26 Nov 17:52, i.e. 12:22 UTC; written 26 Nov evening IST) - #1890 (CLAUDE.md section 10).** Merge SHA and time [git]; go-live, owner test and live reads [owner; coordinator]. Scope discovered: none. Grading surfaces: none moved (`#1890` is checkout order creation only).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Checkout (guest / pay-first)** | one order per Pay tap, 90 s reuse ceiling (`#1890`) | **merged, live (Vercel)** | live: signed-out double-tap Pay -> one unpaid order; dismiss, Pay again -> fresh sheet |
| **Checkout (signed-in: PassCheckout, PacksShop, topupBuy)** | not covered by `#1890` | **unchanged** | `[FU-ORDER-DEDUP-SIGNED-IN]` |
| **Student top-up** | flags on and redeployed (owner, about 17:45 IST); supersedes "redeploy pending" | **live** | live top-up; `[FU-TOPUP-NO-ANALYTICS]`, `[FU-TOPUP-PARENT-LINK]`, `[FU-TOPUP-TUTOR-ENTRY]` |
| **Android in-app pay rescue** | `#1889` owner test: Chrome hop worked, Copy payment link not shown (correct) | **live** | stuck path on a real device |
| **Admin** | Visit quality card live; True AI cost card `recorded:false` 24-26 Nov | **live** | `[FU-AICOST-SILENT-CATCH]` |

> **2026-11-26 (daily; covers IST merges 26 Nov 07:32 to 17:30, i.e. 02:02 to 12:00 UTC; written 26 Nov evening IST) - #1879 - #1881 - #1882 - #1884 - #1885 - #1886 - #1887 - #1883 - #1888 - #1889 (CLAUDE.md section 10).** Merge SHAs and times [git]; live data and the eval [coordinator]. Scope discovered: none. Grading surfaces: none moved (`#1883` changes chapter tagging only, not marks or prompts).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Answer Checker multi-question (whole paper): chapter tags** | one batched detect call per paper (`#1883`); parity 69/69 on `gemini-3.8-flash` | **merged, live (Railway)** | `[FU-1883-PROD-MODEL-PARITY]`; live: a trial paper gets complete tags |
| **Checkout / pay rescue (guest and signed-in)** | parent-first WhatsApp + QR (`#1885`); signed-in direct WhatsApp (`#1888`); Android FB/IG stuck rescue (`#1889`) | **merged, live (Vercel)** | owner live-verify of all three; Android Facebook browser for `#1889`; `#1890` in flight |
| **Student top-up** | sheet, Rs 49 / Rs 149 + GST, 35 / 110 credits (`#1884`) | **merged; Railway flag on, Vercel flag saved, redeploy pending** | live top-up; `[FU-TOPUP-PARENT-LINK]`, `[FU-TOPUP-TUTOR-ENTRY]` |
| **Fair use (Test Series owners) / FAQ** | same cap; FAQ on /board-pass and /test-series (`#1881`, `#1886`) | **merged, live** | `[FU-1881-NITS]` |
| **Admin** | AI cost card (`#1882`); quick-leave card (`#1887`) | **merged, live** | live look at both; `[FU-COST-LT_USD_INR]` |
| **Signed-in UI tests (CI)** | Chapter Test + Full Mock (`#1879`) | **merged** | rest of `[FU-UI-E2E-PHASE2-PAGES]` |


> **2026-11-25/26 (daily, fourth part; covers IST merges 25 Nov 21:58 to 26 Nov 01:49, i.e. 16:28 to 20:19 UTC 25 Nov; written 26 Nov about 02:10 IST) - #1873 - #1874 - #1875 - #1876 - #1877 (CLAUDE.md section 10).** Merge SHAs and times [git]; live checks and the eval [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Answer Checker multi (whole paper)** | "Mark it on your photo" + mark pass (`#1873`), cap 3 (`#1874`), locate-first (`#1875`) | **merged, live; live PASS** | `[FU-MARK-ON-PHOTO-TRIAL-LIVE]` |
| **Chapter Test / Full Mock / Worksheet** | "Mark it on your photo" (`#1877`); locate-first (`#1875`) | **merged, live; Chapter Test live PASS (both)** | Full Mock / Worksheet live; Test Series mark |
| **All one-document grading (server)** | LOCATE-FIRST-1 (`#1875`, `#1876`) | **merged, live** | `[FU-LOCATE-SYNC-SLOW]` |

> **2026-11-25 (daily, third part; covers 25 Nov IST merges 15:42 to 20:01 IST, i.e. 10:12 to 14:31 UTC 25 Nov; written 25 Nov about 20:40 IST) - #1867 - #1868 - #1869 - #1870 - #1871 (CLAUDE.md section 10).** Merge SHAs and times [git]; live checks and the eval [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **Answer Checker: "Read the question" (whole paper)** | each question's own chapter (`#1868`) | **merged, live; live PASS** | - |
| **Answer Checker multi / Worksheet / Chapter Test / Full Mock (one-document upload)** | second look for not-found / no-working / wrong-question answers; summary after a rescue (`#1870`, `#1871`) | **merged, live (Railway); Answer Checker multi live PASS** | `[FU-LOOK2-BANK-LIVE]` |
| **All six grading surfaces (server telemetry)** | `[grade-timing]` outcomes (`#1869`) | **merged, live** | `[FU-LOOK2-REAL-RATE]` |
| **Signed-in UI tests (CI)** | Answer Checker, Board Pass Pay unpaid (`#1867`) | **merged** | rest of `[FU-UI-E2E-PHASE2-PAGES]` |

> **2026-11-25 (daily, second part; covers 25 Nov IST merges 13:16 to 13:30 IST; written 25 Nov about 13:40 IST) - #1862 - #1864 - #1865 - #1863 (CLAUDE.md section 10).** Merge SHAs, titles, times and file lists [git: first-parent trunk log, 4 commits after `c7e4b44e` (#1861)]. Diagnoses, reviews, measurements and rulings: this cofounder session (owner messages 25 Nov 12:11 and 12:17 IST; independent Opus reviews of #1862 and #1863) [coordinator]. **Grading surfaces: `#1863` reaches the scheme-first cache on Answer Checker single/multi and on Worksheet / Chapter Test / Full Mock for bank rows without steps (one-time regeneration); live verify OWED.** Scope discovered: none.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Chapter Test / Full Mock result: checks-left line and not-counted note | re-reads after the server settles the check (`#1862`) | **merged, live (Vercel)** | live: a one-answer series sheet shows the note within about 8 s |
| Desktop shell avatar | white on deeper green, 5.28:1+ (`#1864`) | **merged, live** | look on desktop |
| App-wide (entry chunk) / companion night door | door lazy-loaded; entry gz -6.5 KB (`#1865`) | **merged, live** | door seen late at night on a signed-in page |
| Grading scheme cache (server) | v4 (`#1863`) | **merged (Railway)** | Answer Checker + one structured surface live |

> **2026-11-25 (daily; covers 25 Nov IST merges 07:24 and 07:33 IST, i.e. 01:54 and 02:03 UTC 25 Nov; written 25 Nov about 12:30 IST) - #1858 - #1859 (CLAUDE.md section 10).** Merge SHAs, titles, times and file lists [git: first-parent trunk log, 2 commits after `047493cb` (#1851)]. What each PR does beyond its commit message, reviews, live checks and rulings: the cofounder addendum `claude/HANDOFF_COFOUNDER_SESSION_2026-11-25_ADDENDUM.md` [coordinator]. Repo visibility read from the GitHub REST API this session [git: `gh api repos/chetan-anand-hub/Lazytopper-Production` -> `private: true`]. **Grading surfaces (CLAUDE.md section 4a): none moved** (`#1859` changes only the name given to a new series-paper record on Chapter Test and Full Mock). **Scope discovered: none.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| **/pricing** (parents FAQ) | "How is the Board Pass different from Question Bank + Mocks?" (`#1858`) | **merged, live** (prerender refreshed; Search Console indexing requested) | `[FU-PAPER-LINE-COPY]` (check `PAPER_LINE` against the FAQ framing) |
| **/test-series picker** | Back keeps subject/type/paper and scrolls into view; "Open:" for taken papers; "Your mocks · N · M awaiting"; dropdown chevrons (`#1859`) | **merged, live; live-checked PASS** (freelance.iitian) | iPhone Safari arrows (owner's phone); `[FU-TS-INPROGRESS-LABEL]`, `[FU-TS-BACK-SCROLL-SETTLE]` |
| **Chapter Test / Full Mock (series papers)** | new sittings named for the paper; codes unchanged (`#1859`) | **merged, live** (Full Mock h1 "Maths · Full-Length Test 2" seen live) | `[FU-TS-RETAKE-NAMES]`; `[FU-1840-FM-LIVE]` and `[FU-FM-UNCOUNTED-NOTE]` still owed |

> **2026-11-24 (daily; covers 24-25 Nov IST: merges 14:39 IST 24 Nov to 06:22 IST 25 Nov, i.e. 09:09 UTC 24 Nov to 00:52 UTC 25 Nov; written 24 Nov, updated about 23:05 IST 24 Nov and about 06:30 IST 25 Nov) - #1846 - #1847 - #1848 - #1849 - #1850 - #1811 - #1816 - #1819 - #1854 - #1852 - #1856 - #1855 - #1853 - #1857 (CLAUDE.md section 10).** Scope: the /test-series heading copy, the site-wide Organization structured data, an admin-only read endpoint, a static PDF, and analytics events (Meta and GA4) on the checkout, purchase and engagement paths plus an admin column. Source: `claude/HANDOFF_COFOUNDER_SESSION_2026-11-24.md` and the coordinator's messages [coordinator]; merge SHAs and file lists [git]. **Grading surfaces (CLAUDE.md section 4a): none moved.** No PR in this window changes marks, mistake types, departure handling, the objective clamp or any prompt rule; `#1848` only reads stored mistake logs; `#1811`, `#1816`, `#1819` send analytics events only. **Among student-facing surfaces only /test-series moved in what students see** (`#1846`); the checkout and purchase paths changed only in the events they send. **Live verify recorded tonight:** the 23 Nov `#1840` checks (a)-(d) PASSED on a Chapter Test; the Full Mock surface is still OWED, so `#1840` stays PARTIAL. **Scope discovered: none**; no Scope cell set to Settling.

> **25 Nov update (same PR, before merge) - #1854 - #1852 - #1856 - #1855 - #1853 - #1857.** Source: the coordinator's messages from this session [coordinator]; SHAs and file lists [git]. **Grading surfaces (CLAUDE.md section 4a): none moved.** `#1854` changes only the weekly paper-limit gate on Chapter Test, Full Mock and Worksheet (who may start a paper), not marks, mistake types, departure handling, the objective clamp or any prompt rule; the other five are checkout, page, message and email copy and CI tests. **Flipped:** /pricing, /test-series (parent forward), the parent-pay messages, the server emails. **Test Series Scope leaves Settling:** the 23 Nov §2a item (`[FU-FAIRUSE-TS-OWNER-EXEMPT]`) is CLOSED by `#1854` (server exemption first, then client, as required), confirmed live on Full Mock 25 Nov. The 23 Nov row and §2a stay as written (standing rule 3). **Scope discovered: none.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /test-series (Test Series) | the h1 now starts with "CBSE Class 10 Test Series" (eyebrow moved inside the h1); "full-length mock tests" wording; prerender and ui-e2e snapshots refreshed (`#1846`) | **merged, live** | owner look not recorded; "Forward link to parents" next to Buy is in build (TS-PARENT-FORWARD-1, `[FU-TS-CHECKOUT-BOTH-OPTIONS]`) |
| Chapter Test (series) | nothing new merged; the 23 Nov `#1840` live checks (a)-(d) **PASSED** tonight on Real Numbers Chapter Test 1 (freelance.iitian) | **merged, live; `#1840` Chapter Test verified** | none for `#1840` on this surface |
| Full Mock (series papers, focus sets) | nothing new merged | **merged, live** | **`#1840` live checks (a)-(d) still OWED here: PARTIAL** |
| Checkout and purchase paths (/packs, /board-pass, /test-series, /pricing buy buttons; not student-visible) | Meta InitiateCheckout only when a Razorpay order is created, browser + CAPI with one `event_id` (`#1811`); a paid pack is a standard Meta Purchase with GST-inclusive value, admin/test uids kept out of CAPI (`#1816`) | **merged, live (Vercel and Railway)** | Meta Test Events (owner + Pallabi), then remove `META_TEST_EVENT_CODE` from Railway; the pack-Purchase kill switches must flip together |
| Engagement events (not student-visible) | buyer-propensity score sent as GA4 `buyer_tier` and Meta BuyerTierWarm/Hot, loaded late from `engaged10.ts`'s chunk (`#1819`) | **merged, live** | `[FU-BUYERSCORE-LAZY-TEST]`; entry chunk has 34 B left (`[FU-PERF3-HEADROOM-34B]`) |
| Site head (all pages, Organization JSON-LD) | Crunchbase and Wellfound added to `sameAs` (`#1847`) | **merged, live** | not student-visible; more directories later: `[FU-SAMEAS-MORE-DIRECTORIES]` |
| Admin (not a student surface) | read-only GET `/api/admin/mistake-split` (`#1848`); "Buyer score" column on Students (`#1819`) | **merged** | none |
| Static file `/media/schools/LazyTopper-for-Schools.pdf` (not a product surface) | new booklet (`#1849`), new cover (`#1850`) | **merged, live** | none |
| **/pricing** (25 Nov) | four equal-size slim cards, one Buy each; details inside each card behind "…and more" (✕ / Esc): 7-day free trial, parent forward, "Not in the Bundle.", "CBQ Packs are separate.", "Buying for someone else?"; honest sticky-bar upgrade price (`#1853`) | **merged, live; live-checked 25 Nov 06:45 IST** (Test Series owner: cards 734 px equal; Board Pass Pay ₹1,083 with "Upgrade for ₹918 + GST"; sticky bar at top, hidden while Pay is on screen; Razorpay opened, closed unpaid; Bundle Buy opens its pop-up). Owner approved the screenshots | `[FU-BOARDPASS-PAY-ALIGN]`, `[FU-PRICING-MUTATIONOBSERVER-SCOPE]`; `[FU-PERF3-HEADROOM]` |
| **/test-series** (25 Nov) | "Forward link to parents" under each Buy: signed in (`#1852`); signed out it shares /test-series by share sheet / WhatsApp with no sign-in (`#1855`) | **merged, live**; Scope: **Settling lifted** (`#1854` closed `[FU-FAIRUSE-TS-OWNER-EXEMPT]`) | `[FU-TS-PARENT-HEADING]`; `[FU-TS-UPGRADE-PARENT-GUEST]` still open |
| **Parent-pay messages and page** (25 Nov) | Test Series parent message and page copy (`#1852`); Test Series and Board Pass parent messages name no amount while the founding offer is open; parent pays signed out, "Who will use it?" puts it on the child's number (`#1855`) | **merged, live** | live parent-pay round trip not recorded; `[FU-TS-PARENT-HEADING]` |
| **Server emails** (25 Nov; abandoned checkout, guest abandon, trial ending, founding nudge, concierge) | founding nudge and buttons dated "founding price till 30 Nov, then ₹2,499 + GST"; concierge `checkout_help` names no amount (`#1857`) | **merged, live (Railway)** | `[FU-FMP2-NITS]`, incl. **no Test Series abandoned-checkout email** (`packDisplayName` lacks `test_series`) |
| **Chapter Test / Full Mock / Worksheet paper-limit gate** (25 Nov; not grading) | Test Series owners and Board Pass holders never stopped by the trial weekly paper limit; uncached tier after payment (`#1854`) | **merged, live; Full Mock confirmed live** (no wall, Start works, one-answer sheet graded, checks stayed 2 of 2) | `[FU-FM-UNCOUNTED-NOTE]` (note missing on Full Mock); `[FU-1840-FM-LIVE]`; `[FU-LIMITS-POSTPAY-CACHE]`, `[FU-FAIRUSE-ISPREMIUM-CACHE]` |
| **CI ui-e2e** (25 Nov; not student-visible) | signed-in Playwright smoke on Firebase emulators, CI-only switch, build refuses it on Vercel (`#1856`) | **merged** | Phase 2 page coverage next; `[FU-UIE2E2-NITS]`; `[FU-UI-E2E-REQUIRED-CHECK]` |
| /cbq-packs (25 Nov, no change) | nothing merged; the WhatsApp opt-in already sits inside its buy pop-up (PackDialog `packs-wa`) | live, checked 25 Nov | none: CBQ-WA-OPTIN-1 dropped |

> **2026-11-23 (daily; UTC day 23 Nov, written 24 Nov IST) - #1820 - #1821 - #1822 - #1830 - #1831 - #1824 - #1835 - #1823 - #1825 - #1826 - #1832 - #1838 - #1827 - #1836 - #1828 - #1829 - #1839 - #1834 - #1837 - #1841 - #1842 - #1840 (CLAUDE.md section 10).** Scope: the Test Series (/test-series, Full Mock, Chapter Test, focus sets), grading display and the marking-scheme generator, step marks on bank rows, the landing page, /pricing and green buttons across the app, and the in-app browser pay path. Source: `claude/HANDOFF_COFOUNDER_SESSION_2026-11-23.md` [coordinator]; merge SHAs [git]. **Grading surfaces (CLAUDE.md section 4a):** `#1822` reaches Answer Checker single and multi (a student's own question, `core.cjs:527`); bank surfaces never ask the model for a scheme (`isSchemeCandidate`, `core.cjs:155`, only fires on empty `solutionSteps`). Live-verified on Answer Checker (own question) and Quick Practice by the cofounder in the owner's Chrome; a second surface and the Railway counters are OWED. `#1840` changes marks display and not-found handling on Chapter Test, Full Mock and focus sets; live verify OWED on BOTH Chapter Test and Full Mock (owner), so it is PARTIAL. No prompt, mark rule or clamp changed anywhere else. **Scope discovered: YES (one item)**, logged in DECISION_LOG (2026-11-23, ruling 16) and in section 2a below: the FAIR-USE paper pass has no Test Series owner exemption, so the Test Series Scope cell is set to **Settling** until `[FU-FAIRUSE-TS-OWNER-EXEMPT]` lands.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /test-series (Test Series) | hero "written answers marked step by step in minutes", Buy above the fold on phones (`#1830`); Easier / Standard / Harder labels (`#1831`); one free test with written marking (`#1836`); 30 focus sets (`#1837`) | **merged, live**; Scope: **Settling** | owner purchase and free-test live look partly done on 23 Nov (copy, chip, free-test note, free written check worked); a second paper in a week for a trial-tier owner: `[FU-FAIRUSE-TS-OWNER-EXEMPT]` |
| Full Mock (series papers, focus sets) | scorecard out of 80 with unmarked listed apart, trend, board estimate, no sharing until fully marked (`#1832`); "Not attempted · 0" under the 0.5 unreadable-share line, "Upload all pages again", the second-test wall offers both products, "fully graded" only when every mark is marked, "Checks left" refresh (`#1840`) | **merged, live** | **PARTIAL: `#1840` live checks (a)-(d) OWED on Full Mock AND Chapter Test**; board estimate not yet seen live (needs two fully graded same-subject full tests) |
| Chapter Test (series and bank) | same display and not-found handling (`#1832`, `#1840`); step marks on 302 bank rows changed seeded draws for several chapters, pinned papers unchanged (`#1823`-`#1829`, `#1834`, `#1842`) | **merged, live** | `#1840` live checks OWED; STEPMARK-3 live check: one graded Chapter Test from a changed chapter |
| Answer Checker (single and multi) | the marking scheme is no longer cut off (`#1822`, `core.cjs:527`); honest progress display while an answer is marked (`#1835`) | **merged, live** | `#1822` second surface and Railway `[scheme-gen]` counters OWED; `#1835` live look not recorded |
| Quick Practice, Worksheet | scheme path untouched (bank rows carry steps); step marks on changed chapters (STEPMARK-3); progress display (`#1835`) | **merged, live** | Quick Practice checked with `#1822` [coordinator]; one Worksheet or Quick Practice after STEPMARK-3 OWED |
| Result scorecards (all paper surfaces) | marks always out of the paper's full marks, unmarked listed separately, biggest-loss line counts only marks lost to mistakes (`#1832`, `#1840`) | **merged, live** | covered by the `#1840` live checks |
| Landing (/) | readable colours, darker grey text (`Welcome.tsx` colour values only, owner-approved) (`#1839`) | **merged, live** | owner look not recorded |
| /pricing | Pay bar on desktop too (`#1839`) | **merged, live** | owner look not recorded |
| Green buttons (white on green, all surfaces) | one shared readable green plus a guard test (`#1841`) | **merged, live** | `[FU-DESKTOPSHELL-AVATAR-CONTRAST]` (sidebar avatar still 2.70:1; globally forbidden file) |
| In-app Instagram/Facebook browsers on Android (packs shop, /test-series, /board-pass and other buy buttons) | Buy opens Chrome first (`#1820`, `#1821`) | **merged, live** | live check not recorded; watch sales after the 22 Nov hang (6 timed-out orders) |
| CI (every PR) | real-browser `ui-e2e` check, six pages at 360 and 1280 (`#1838`) | **merged, live** | make it a required check after a few clean days (`[FU-UI-E2E-REQUIRED-CHECK]`) |

### ⚠ §2a - SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-11-23, ruling 16, per `CLAUDE.md` section 10)*
The unrequested `#1840` change that skipped the client weekly-limit check for Test Series owners was reverted: the server's FAIR-USE paper pass (`fairUse.cjs` `handlePaperPass`) has no Test Series owner exemption, so a trial-tier series buyer would write a whole paper and then be refused at grade time (409 `trial_limit`). The surface is /test-series and the Full Mock / Chapter Test paper path; Scope = Settling until the server exemption (money / entitlement: spec, independent review, kill switch) and then the client change land: `[FU-FAIRUSE-TS-OWNER-EXEMPT]`.

> **2026-11-22b (first daily of UTC day 22 Nov; written 22 Nov about 18:15 IST) - #1810 - #1815 - #1813 - #1812 - #1814 - #1808 - #1817 - #1805 - #1809 (CLAUDE.md section 10).** Scope: mistake typing on every grading surface (`#1805`), the checkout and payment-return path (`#1808`, `#1809`, `#1812`, `#1813`), old result lists (`#1814`), the admin students page (`#1817`), and server-side AI failure alerts (`#1810`, `#1815`, no student-visible change). **Grading surfaces (CLAUDE.md section 4a):** `#1805` changes mistake typing (not marks) on all six surfaces through one rulebook, schema and post-processor [gh]; call sites below. **Live verification reached ONE path (single: Answer Checker 1.5/2, Concept gap, correct) [coordinator], so `#1805` is PARTIAL until a structured surface is run.** No scope was discovered; no Scope cell set to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker, single question (single path, `checkSolution.cjs:467` `core.gradeSet`) | blank asked-for reason typed Concept gap without proof; dropped power typed by evidence; reason always its own step (`#1805`) | **merged, live** | live-verified [coordinator]: 1.5/2, lost half mark typed Concept gap, correct |
| Answer Checker multi-question, Worksheet, Chapter Test, Full Mock (structured path, `checkSolution.cjs:989` `gradeStructuredSet`) | same rules via the same `rules.cjs` / `schema.cjs` / `postprocess.cjs` (`#1805`) | **merged, live** | **PARTIAL: structured-path live check OWED**, including one `document`/PDF paper (`#1805` body transport caveat) |
| Quick Practice (batch structured `:989`; per-card single `:467`) | same (`#1805`) | **merged, live** | covered by whichever path is live-checked; not separately verified |
| Me / Progress, weak areas, tutor (MI) | blank asked-for reasons now add `conceptual` weak-area entries; "Not attempted" and "reason not recorded" fall (`#1805` body) | **merged, live** | watch for students surprised by new Knowledge-gap entries on right answers |
| Chapter Test, Full Mock history and the Home pending-papers list | pre-`#1802` graded papers stop reading "Awaiting sheet" (read-time, no writes) (`#1814`) | **merged, live** | checked on the owner's account [coordinator] |
| Checkout: packs shop, /test-series, /cbq-packs, /board-pass, /pricing PassCheckout, /for-parents, GuestPaySheet | intent-only checkout.js warm-up, overlapped order reads, "Opening secure payment..." copy, open-time events (`#1809`); in-app "Pay in Chrome/Safari" for signed-out visitors (`#1808`); stuck-sheet bar after a UPI-app return (`#1812`) | **merged, live** | `#1809` owner purchases OWED; `#1808` and `#1812` live checks not recorded |
| Payment capture (signed-in, guest, parent verify and status routes) | late authorisation never manually captured; refusals answer pending; refunded ends pending (`#1813`) | **merged, live** | live check not recorded; `[FU-GUEST-VERIFY-REFUSED-COPY]` (a pending answer may read "Payment received") |
| /admin/students | "Ordered, not paid" card (`#1817`) | **merged, live** | owner live look not recorded; `[FU-ADMIN-EMAIL-MASK-SCOPE]` |

> **2026-11-22 (third daily of UTC day 21 Nov; written 22 Nov early morning IST) - #1799 - #1800 - #1801 - #1802 - #1803 - #1804 - #1806 (CLAUDE.md section 10).** Scope: the Answer Checker upload and free-check path, grading time-out and speed, result copy and lists on every paper surface, and the signed-out checkout return. **Grading surfaces (CLAUDE.md section 4a):** no grader prompt, marks, mistake-type, departure-handling or clamp rule changed [coordinator; PR file lists show no prompt or rule file]. The path around the grader moved: retry and time-out (`#1800`), when the scheme is prepared and how long a one-question grade may run (`#1804`, `#1806`), and result copy and lists (`#1801`, `#1802`). **Live verification reached ONE surface only (the signed-out free-check Answer Checker), so `#1804` and `#1806` are PARTIAL until a second surface is run.** No scope was discovered; no Scope cell set to Settling. `#1805` (GRADER-TYPE-1, DRAFT, not merged, head `d6111132`) will change mistake typing on the same six surfaces when it merges; nothing in this block counts it as moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (signed-out free check, single question and multi-question upload) | uploaded paper wins over hidden typed text; "Your free check marks question 1 ..." up front (`#1799`); time-out is a retryable 504 with one quiet re-send and a fresh App Check token (`#1800`); one early scheme prepare for an admitted free check, up to 110 s for a one-question grade (`#1804`) | **merged, live** | **PARTIAL.** Live-verified signed out (22 Nov 01:05 and 02:15 IST): 3-question Maths paper read correctly, Q1 2/2, a 3-mark HCF/LCM question 3/3 in about 20 s. A signed-in second surface is owed. `[FU-FREECHECK-GRADE-ALL-COPY]`; `[FU-SCHEME-GEN-EMPTY]` (P0: a keyless question can be graded with no scheme) |
| Answer Checker (signed in, single and multi-question) | retry and time-out (`#1800`); early scheme prepare and 110 s one-question deadline (`#1804`); result copy "Not answered on the pages you uploaded" (`#1801`) | **merged, live** | **PARTIAL.** Not live-verified by the coordinator in this window; owed as the second surface |
| Chapter Test, Full Mock | "Not answered on the pages you uploaded", right paper noun, "still checking" stage, `ChapterTestUploadPanel` `stageLabel` (`#1801`); a graded paper is never "Awaiting sheet", "Some questions not graded", skipped never under "Where marks slipped" (`#1802`) | **merged, live** | owner or human look at a graded paper in history; older records need `[FU-RESULT-LIST-BACKFILL]` (owner's yes) |
| Quick Practice, Worksheet (graded result) | result copy, lost-marks counts exclude unanswered, "still checking" stage on Quick Practice (`#1801`); skipped never "slipped" via the shared model (`#1802`) | **merged, live** | not live-verified in this window; the earlier second-surface checks stay owed |
| Packs shop, /test-series, /for-parents, the restored-purchase card (checkout return) | signed-out buyer back from GPay or PhonePe on a reset page sees the purchase: status proof, `POST /api/pay/guest/order-status`, 30-minute note, resume, bounded re-checks (`#1803`) | **merged, live** (route answers 400 for a junk body) | **owner's live purchase test OWED** (Instagram in-app: pay, return; cancel; reload; normal browser), `[FU-PAYRETURN-LIVE-TEST]`; `[FU-PAYRETURN-N5-GUEST-CAPTURE-GAP]` |

> **2026-11-21b (second daily; UTC day 21 Nov, written 21 Nov evening) - #1795 - #1796 - #1797 (CLAUDE.md section 10).** Scope: the Cancellation Policy page and the speed of the sales landing pages. **Grading surfaces (CLAUDE.md section 4a):** no grader prompt, marks, mistake-type, departure-handling or clamp rule changed, and none of the six surfaces moved [PR file lists]. No scope was discovered; no Scope cell set to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /legal/refund | names the Test Series Pack, the upgrade to Board Pass and CBQ Packs; WhatsApp line for file problems (`#1795`) | **merged, live** (live verified earlier) | none |
| /cbq-packs, /board-pass, /packs, /for-parents | small stylesheets inlined; blocking links to 0 (`#1796`) | **merged, live** (/cbq-packs served HTML has 0 blocking stylesheets) | CrUX effect needs about 28 days |
| /test-series | blocking links 6 to 1 (PacksShop 8.9 KB stays linked) (`#1796`); hero h1 font-display block (`#1797`) | **merged, live** | Quality Score re-check about 5 Dec |
| /cbq-packs, /board-pass hero | hero h1 font-display block, one LCP candidate (`#1797`) | **merged, live** (h1 computed font "LT Fraunces Hero") | PageSpeed noisy (84/84/90 after); `[FU-BOARDPASS-1280-CLS]` |
| Answer Checker, Worksheet, Chapter Test, Full Mock, Quick Practice (grading) | none | unchanged | the earlier second-surface checks stay owed |

> **2026-11-21 (daily; UTC day 21 Nov, written 21 Nov) - #1792 - #1793 (CLAUDE.md section 10).** Scope: the signed-out free Answer Checker check, and admin ad-source display. **Grading surfaces (CLAUDE.md section 4a):** no grader prompt, marks, mistake-type, departure-handling or clamp rule changed. Of the six surfaces only the signed-out free multi-question Answer Checker check changed (`#1793`: one question sent and graded, rest locked); the other five are unchanged. **`#1792` moved admin only** (display names in /admin Students and Purchases); no learner surface moved. No scope was discovered; no surface Scope cell changes.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (signed-out free check, multi-question upload) | marks only the first gradable question; locked rows for the rest with the 7-day trial prompt; pre-grade line; server truncation on `/api/grade-worksheet` with `freeCheckGradedOf {graded,total}`; restored card after sign-up with "Mark the rest now" (`#1793`) | **merged, live** (`/version.json` = `52eac50a`) | **PARTIAL.** Signed-in multi-question upload live-verified (3 of 3 graded, 6/6, no locked rows). Signed-out run on a real phone in a private window owed (headless fails App Check); `[FU-FREECHECK-ONEQ-SIGNEDOUT-LIVE]` |
| Answer Checker (signed in: single and multi-question), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| Admin (Students and Purchases Source column) | Board Pass and Test Series campaign and ad-group names; Demand Gen reads "YouTube ad" (`#1792`) | **merged, live** (admin display only) | look at the Source column after deploy |

> **2026-11-19 (daily; UTC day 19 Nov, written 20 Nov) - #1777 - #1789 (CLAUDE.md section 10).** Scope: the Test Series (180 tests, free re-check, page redesign, scorecard), graded Quick Practice access, validity dates, pack-page structured data, and step-mark bank data. **Grading surfaces (CLAUDE.md section 4a):** per the coordinator no grader prompt, marks, mistake-type or clamp rule changed; who may run a graded written Quick Practice check changed (`#1785`) and a free re-check was added for the Test Series (`#1782`). No scope was discovered; no surface Scope cell changes. Beyond the rows below, no other surface cell moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Quick Practice (graded written) | Board Pass only; trial keeps it; Basic and Test-Series-only see a Board Pass wall (`#1785`) | **merged, live** | a Test-Series-only account and a free account live check; second grading surface check stays owed |
| Chapter Test and Full Mock (Test Series papers) | 180 tests, per-paper resume keys (`#1780`); one free re-check on an unreadable sheet (`#1782`); bank rows with fixed step marks (`#1777` `#1778` `#1779` `#1781` `#1783`); scorecard and chooser fixes (`#1787`) | **merged, live** | graded Trig/Circles step marks live; first real purchase |
| /test-series | subject then chapter/paper pickers, in-place Buy at ₹1,179, "2 checks per paper" explainer, one validity phrase (`#1788`) | **merged, live** | no horizontal scroll at 360 px and checkout opening in place LIVE-VERIFIED; payment not completed |
| /pricing | in-place Test Series Buy (`#1788`); validity line (`#1789`) | **merged, live** | page-speed re-test |
| /board-pass, /legal/refund, llms.txt | valid till 28 Feb 2027, read-time extension for existing holders (`#1789`) | **merged, live** | owner Board Pass active until 28 Feb 2027 LIVE-VERIFIED; refund wording check owed |
| /packs and /cbq-packs | Product JSON-LD image (`#1784`); no-returns policy and instant digital delivery on offers (`#1786`) | **merged, live** | Search Console Validate fix running since 19 Nov |
| Question bank (step marks) | 515 generated rows retired (`#1778`); mark splits on Maths rows (`#1777` `#1779` `#1781` `#1783`) | **merged, live** | Science batches |

> **2026-11-18 (daily; UTC day 18 Nov, written 19 Nov) - #1748 - #1768 (CLAUDE.md section 10).** Scope: a new product (the Test Series Pack) across /test-series, /pricing, /packs, the Chapter Test and Full Mock pages, the paid pop-up and /board-pass, plus payment, tracking and ads-landing work. **Grading surfaces (CLAUDE.md section 4a): no prompt, marks, mistake-type or clamp rule changed.** What changed on grading is who is admitted and how a series check runs (job mode), and what the tutor is given. No scope was discovered; no surface Scope cell changes (the Test Series surfaces are new and still moving, see owed).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (single and multi-question upload), Worksheet, Quick Practice | none (the tutor now says "Answer Checker" and receives paper MCQ picks, `#1759`) | unchanged | the earlier second-surface checks stay owed |
| Chapter Test | fixed series papers `?series=1`; written-answer, download and graded-sheet gates; ONE free test; after-test analysis; series checks admitted server-side and graded in job mode; owners not metered by LIMITS-1; PDF-pack owners keep downloads; owners skip the 3/day cap (`#1757` `#1758` `#1760` `#1763` `#1764` `#1765` `#1768`) | **merged, live** | LIVE-VERIFIED as a Test Series owner: graded 25.5/31 in about 75 s, job mode, checks 2 to 1 to 0, 3rd refused 402. Owed: `#1763` Bundle owner; a free account's one-test wall |
| Full Mock | fixed papers `?paper=n` (20 per subject); same gates, analysis, job-mode checks, owner cap exemption (`#1757` `#1758` `#1760` `#1763` `#1764` `#1768`) | **merged, live** | LIVE-VERIFIED as owner: job 202 completes; cap uncapped (count stayed 3). Owed: Mock Pack owner download; the overlap line at `FullMockPage.tsx:1735`; "awaiting sheet" banner |
| /test-series | new page, then redesigned: tabs, accordions, offer cards, owner view, flash fix, island (`#1757` `#1762`); online-product copy (`#1765`) | **merged, live; sales on since about 02:00 IST 19 Nov** | first real purchase to be confirmed; Test Series ads not made |
| /pricing | four cards, Test Series second; compare table with a Test Series column (`#1761`) | **merged, live** | none stated; legacy three-column page behind `VITE_PRICING_HUB_DISABLED` |
| /packs and /cbq-packs | Test Series row and My packs row (`#1760` `#1765`); wording and SEO-page Buys (`#1753`); touch targets (`#1748`); mobile warm-up, sticky bar, bubble (`#1754`); FAQ/JSON-LD (`#1752`) | **merged, live** | owner state checked live; none else stated |
| Paid pop-up ("Payment received") | cross-sell, up to 3 suggestions (`#1766`); online-product copy (`#1765`) | **merged, live** | a real pack purchase and a real Test Series purchase |
| /board-pass | pre-boards line and founding countdown (`#1755`); Test Series to Board Pass credit shown on checkout (`#1767`) | **merged, live** | LIVE-VERIFIED: ₹918 + ₹165 = ₹1,083 on the page and in the Razorpay sheet (closed, not paid). Owed: the ₹1,083 payment, then invoice and `creditedToPass` |
| Razorpay order / verify / webhook / grant | Test Series upgrade credit (server, fails closed) (`#1767`); in-app rescue card (`#1749`); server-side Meta/GA4 events (`#1750`) | **merged, live** | the ₹1,083 payment; Meta/GA4 test events |
| Admin Students and Purchases | campaign / ad group / keyword / landing (`#1756`) | **merged, live** | fill `AD_GROUP_NAMES`; needs the Railway and Vercel deploys confirmed |
| /browse | CBSE strip layout shift removed (`#1751`) | **merged, live** | none stated |
| Tutor | "Answer Checker" name; paper MCQ pick reaches the tutor (`#1759`); tutor wall Board Pass only (`#1757` `#1765`) | **merged, live** | one owner run (see NEXT_ACTION) |

> **2026-11-17 (daily; written 17 Nov) - #1737 - #1746 (CLAUDE.md section 10).** Scope: the pack sample dialog, the Razorpay sheet, order records and admin Purchases, the footer and /cbse/class-10, and two new public page families. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface Scope cell changes.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| Pack window (sample tap) | "Liked the sample?" buy option (`#1737`) | **merged, live** | one live sample tap |
| Razorpay checkout sheet | UPI block first; switch `VITE_RZP_UPI_FIRST_DISABLED` (`#1738`) | **merged, live** | the Rs 58 pack test |
| Orders and admin Purchases | `source` on payOrders and in admin; switches `ORDER_SOURCE_DISABLED`, `VITE_ORDER_SOURCE_DISABLED` (`#1740`) | **merged, live** | the "Source:" line on the next real order |
| Link-preview copy (og/twitter) | "Start your 7-day free trial." (`#1739`) | **merged, live** | none stated |
| Footer, /discord, Organization `sameAs`, /cbse/class-10 | Discord link and redirect; CommunityRow, switch `VITE_COMMUNITY_ROW_DISABLED` (`#1741`) | **merged, live** | Discord email verification (owner) |
| /important-question-of-the-day and one page per question | new hub and pages, IQ #1, #6, #7, #8 in the bank at `#1742`, then #9 to #15 for 24 to 30 Nov (`#1746`) | **merged, live** | a new batch after 30 Nov |
| Island footer observer | daily pages skip it; PageSpeed 80 to 99 (`#1743`) | **merged, live** | none stated |
| /free-mcq-class-10 hub and 27 chapter pages | 173 preview MCQs; numbers match the v2/v3 PDFs (`#1744`, `#1745`) | **merged, live** | Google indexing of the hub was requested; low-priority PSI 93 |

> **2026-11-16 (daily; written 16 Nov) - #1733 - #1734 (CLAUDE.md section 10).** Scope: the Razorpay webhook signature check and the public footer. **No grading surface moved (CLAUDE.md section 4a).** The footer moved on every public page (two social links). No other surface moved; no scope was discovered.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| Footer (every public page) | "WhatsApp channel" and "Telegram channel" links (`#1734`) | **merged, live** | none stated |
| /whatsapp, /telegram | 307 redirects to the WhatsApp Channel and https://telegram.me/lazytopper_cbse (`#1734`) | **merged, live** | none stated |
| Organization `sameAs` (`index.html`) | both channels added (`#1734`) | **merged, live** | none stated |
| Payment webhook | signature variants a, b, c2, `naPaths`/`cps` diag; switch `WEBHOOK_SIG_VARIANTS_DISABLED` (`#1733`) | **merged, live, but real webhooks still fail `bad_signature`** | the ASCII-only checkout description fix (`[FU-WEBHOOK-ASCII-DESCRIPTION]`, owner OK first), then a real capture returning 200 |

> **2026-11-14 (daily; written 14 Nov) - #1726 - #1728 (CLAUDE.md section 10).** Scope: /cbse/class-10 (date sheet, pills, free-resources block), three new public landing pages, and the free `free/` download path. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface Scope cell changes.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| /cbse/class-10 date sheet and status pills | released 2027 date sheet, real first-paper date, feed-driven pills (`#1727`) | **merged, live** | none stated |
| CBSE mirror (CI job) | headline rules and a review issue for a new important circular (`#1727`) | **merged** | the first issue the job opens will show it live |
| /mock-test-class-10, /question-bank-class-10, /cbse-marking-scheme-class-10 | new public landing pages (`#1726`) | **merged, live** | indexing watched as for other SEO pages |
| /cbse/class-10 "Free chapter practice" (`#free`) | list, per-chapter and ZIP downloads, sign-in to download (`#1728`) | **merged, live**, 27 PDFs and 3 ZIPs published | owner phone check (signed-out list, sign in, back to `#free`; a ZIP unzips) |
| Free-resources server and `free/` storage | public list, signed-in 15-minute links, per-uid rate limits (`#1728`) | **merged, live** (live API checks passed) | none stated |
| Excellence Kit row | built, nothing published (`#1728`) | **merged, dormant** | publish the kit release |

> **2026-11-13 (daily, fifth; written 13 Nov night) - #1708 - #1724 (CLAUDE.md section 10).** Scope: the post-payment pop-up and GST step on every checkout, the parent-pay link pages, signed-out ZIP, the unclaimed-order paths (claim, put-on-account, second-login prompt, sweep, alert), and admin accounts/purchases. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| Paid pop-up (PaidSheet) | "Who will use this?" first, files folded (`#1709`) | **merged, live** | Rs58 pack end to end |
| All checkouts (GST) | state + PIN after payment (`#1713`); email-link fallback (`#1716`) | **merged, live** | live test; held signed-in orders watched |
| Parent-pay link pages | state + PIN after payment (`#1717`) | **merged, live** | live test of the page |
| /packs on a phone | sticky Buy bar rule (`#1710`) | **merged, live** | 360 px look |
| Free sample / WhatsApp opt-in | tick turns green (`#1708`) | **merged, live** | owner check |
| Signed-out pack download | one ZIP of the whole pack (`#1714`) | **merged, live** | phone ZIP check |
| Claim at sign-in | payer attached at once in the hold; held claim retries (`#1719`, `#1720`) | **merged, live** | a held order seen live |
| Put it on this account | proof claim, preview, prompt (`#1721`) | **merged, live** | live test; switch `PUT_ON_ACCOUNT_DISABLED` |
| Second-login prompt | offered once after a purchase lands (`#1722`) | **merged, live** | live look; switch `VITE_SECOND_LOGIN_PROMPT_DISABLED` |
| Unclaimed orders (server) | hold-end sweep + owner alert (`#1724`) | **merged, live** | one stuck order emails the owner once; switches `UNCLAIMED_SWEEP_DISABLED`, `UNCLAIMED_ALERT_DISABLED` |
| Admin /students | merge two real accounts (`#1723`); buyer's opt-in number (`#1711`); unclaimed badge (`#1724`) | **merged, live** | admin merge with two test accounts |
| Analytics | sign-in hop is not a visit source (`#1712`) | **merged, live** | none stated |
| Payment webhook | signature failure diagnosis (`#1715`) | **merged, live (logging only)** | owner moves the webhook URL to Railway |

> **2026-11-13 (daily, fourth; written 13 Nov) - #1695 - #1706 (CLAUDE.md section 10).** Scope: the signed-out and signed-in checkout, the abandoned-checkout and receipt emails, the WhatsApp opt-in, Meta events, /packs on a phone, and the retired /for-parents v1 components. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the earlier second-surface checks stay owed |
| Signed-out Buy / Pay (PacksShop, PassCheckout, CheckoutSheet) | opens Razorpay at once, "Who will use this?" after payment (`#1698`); WhatsApp number + tick above Buy (`#1700`) | **merged, live** | owner live test of both |
| Free sample download | WhatsApp number + tick (`#1700`) | **merged, live** | owner live check |
| /packs on a phone | Bundle Buy bar sticky from the first screen (`#1697`) | **merged, live** | 360 px look |
| Paid pop-up (PaidSheet) | reopen button hides after "child" / "me" (`#1702`) | **merged, live** | Rs58 pack re-test |
| Purchase card after a reload | also on /cbq-packs, /pricing, /board-pass (`#1706`) | **merged, live** | one real signed-out payment, reload on each page |
| Receipt email | hold-end default names the payer's account (`#1705`) | **merged, live** | a held order seen live |
| Abandoned-checkout email | UPI line after a failed attempt (`#1696`) | **merged, live** | none stated |
| Meta events | InitiateCheckout, `_fbc`, looser gate (`#1699`) | **merged, live** | Meta Events Manager check; CAPI not built |
| Payment webhook | reject reason logging (`#1695`) | **merged, live** | find the cause of the 400s |
| /for-parents | v1 components deleted (`#1704`); page itself unchanged | **merged** | none |
| Admin / ops | `storage.rules` record (`#1701`); template N3 check (`#1703`) | **merged** | a real template run |

> **2026-11-12 (daily, third; written 12 Nov night) - #1687 - #1692 (CLAUDE.md section 10).** Scope: the post-payment paid screens, My packs, the receipt email, sign-in-method messages, and the pack PDF download path (templates, server stamp, client switch). **No grading surface moved (CLAUDE.md section 4a);** the one grading-adjacent point is that a server-downloaded paper registers the server's worksheet JSON, not yet live-verified. No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed; upload grading against a server-downloaded paper code (`#1692`) |
| Paid screen, signed in (PassCheckout, PacksShop; /packs, /cbq-packs, /pricing, /board-pass, /for-parents) | one post-payment pop-up with the who-card (`#1687`); sign-in-in-use wording and "Send a new code" (`#1689`) | **merged, live** | Rs58 pack re-test (owner, test (c)); `#1687` at 360 px and desktop; `#1689` on Settings and the link step |
| My packs and the receipt card | paper-row layout (`#1687`); downloads from the server link first with silent fallback; "Download all (ZIP)" per group (`#1692`) | **merged, live** | one ZIP; Android Chrome, iOS Safari, an in-app browser; a preview with `VITE_PACK_SERVER_PDF_DISABLED=1` |
| Pack PDFs (templates, server stamp) | 828 templates in CI and published (`#1690`); `/api/packs/file-link` and `/zip-link` (`#1691`) | **merged, live** (one stamped download live-verified) | `[FU-PACK-TEMPLATES-LIVE-VARIABLE]`; Storage rules in the repo; the open review items |
| Receipt email | R5 conditional `no_address` write and R4 stale-`sending` re-claim (`#1688`) | **merged, live** | R6 (generic hold-end receipt) |
| Admin activity | the `paid_sheet_shown` event allowlist line (`#1687`) | **merged, live** | |
| Other surfaces | not moved by these PRs | unchanged | |

No grading surface moved.

> **2026-11-12 (daily, second; written 12 Nov) - #1676 - #1685 (CLAUDE.md section 10).** Scope: the checkout sheet and paid screens, owned-pack and receipt surfaces, /for-parents, Settings sign-in methods, and admin purchases. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| Checkout sheet, signed out (/pricing, /board-pass, /cbq-packs, /packs, /for-parents) | pay first, then "Who will use it?" (`#1676`); stacked layout (`#1677`); copy after pay-first (`#1678`); /for-parents Pay opens it preselected "someone else" (`#1682`) | **merged, live** | live run of the five paths (`#1676`); test (c) signed-out "someone else"; PAID-SHEET-1 (the card sits at the page bottom) |
| Paid screen, signed in (PassCheckout, PacksShop) | "Who else will sign in?" card (`#1684`); move to the child's phone or email (`#1685`) | **merged, live** | `#1685` live PASS by the owner; test (d); PAID-SHEET-1 (confirmation and card scroll away) |
| Purchase card and My packs | purchase card, count on the row, Home card, honest empty line (`#1680`) | **merged, live** | a real signed-out payment and reload; the reload card shows only on /packs; My packs paper rows squeezed on desktop (PAID-SHEET-1) |
| Settings | "Ways to sign in" (`#1684`) | **merged, live** | test (d): Firebase phone linking and the Google link on production |
| Receipt email | one receipt per paid order (`#1683`) | **merged, live** | live PASS by the owner (single email, GST invoice link, masked sign-in line); `[FU-RECEIPT-EMAIL-REVIEW-ITEMS]` |
| /for-parents | rebuilt as a sales page, island, pay-first (`#1682`) | **merged, live** | a real payment on the Vercel preview; Lighthouse re-run there; `[FU-PARENTS-V1-RETIRE]`; 1 Dec re-capture |
| Meta and GA4 Purchase | `eventID` and cross-tab dedupe (`#1679`) | **merged, live** | test (e) Meta test-event; `[FU-PURCHASE-ORDERID-PACKSSHOP]` |
| Admin Purchases | move a pack, merge a `pay-...` account (`#1681`); "Receipt emailed" (`#1683`) | **merged, live** | a live admin run |
| Other surfaces | not moved by these PRs | unchanged | |

No grading surface moved.

> **2026-11-12 (daily; written 12 Nov) - #1669 - #1674 (CLAUDE.md section 10).** Scope: the /pricing hub, /packs, and the two new pages /board-pass and /cbq-packs. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling. `#1674` merged (`9670339`, 12 Nov 04:57 IST); the page-name cells are flipped for it.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| /pricing | three-card hub: Board Pass, CBQ Packs, Question Bank + Mocks; the old layout stays behind `VITE_PRICING_HUB_DISABLED=1` (`#1671`); card labels, Back returns to the card you left, inline My packs block only after a verified payment, parent-share row (`#1673`) | **merged, live** (signed-out check 360 and 1280; phone 3,541 -> 1,943 px) | the owner's signed-in checks of the parent-share row and My packs after a real payment; `[FU-HUB-CBQ-CARD-EMPTY-SPACE]`; `[FU-PRICING-NOT-ISLAND]` (Lighthouse about 77) |
| /board-pass (NEW) | new page with Buy on the page (`#1669`); deviations fixed (`#1670`) | **merged, live** (phone 2,926 px) | a real signed-in payment (owner); `[FU-SALESPAGES-COLD-TAP]`; client page name sent since `#1674`; signed-in live check owed |
| /cbq-packs (NEW) | new page with Buy on the page (`#1669`); deviations fixed (`#1670`) | **merged, live** (phone 2,068 px) | a real signed-in payment (owner); `[FU-SALESPAGES-COLD-TAP]`; client page name sent since `#1674`; signed-in live check owed |
| /packs | rebuilt as "Question Bank + Mocks": Bundle first, Maths/Science switch, three compact rows, folds; `/packs#cbq` forwards to /cbq-packs keeping utm/gclid (`#1672`) | **merged, live** (phone 3,226 -> 1,682 px; Bundle Buy on the first 360 x 640 screen) | `[FU-PACKS-TBT-AND-LABELS]`; `[FU-PACKS-LPE-CONFOUNDED]`; the 15 Nov Speed Insights reading |
| Admin activity page names | the server accepts `board-pass` and `cbq-packs` (`#1670`) | **merged, live**: the client now sends `board-pass` and `cbq-packs` (`#1674`, `9670339`); client = server allowlists equal | signed-in live check: activity batch 2xx, admin shows "Board Pass page" |
| Other surfaces | not moved by these PRs | unchanged | |

No grading surface moved.

> **2026-11-11 (daily; written 11 Nov) - #1660 - #1667 (CLAUDE.md section 10).** Scope: the signed-out checkout first screen, the self-pay landing, the boards countdown strip and founding line, /for-parents, /practice-hub and /packs first load, the "answer key" website wording, and the admin Purchases test flag. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling. Ads are not product surfaces (noted in SESSION_LOG only).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| /packs (page load) | an island: paints from the prerendered body; the app loads on idle, or at once for `?buy=`, `?t=`, `?from=`, any hash or a signed-in visitor (`#1667`) | **merged, live** (version.json = `1cb0aae` per the coordinator) | `[FU-PACKS-SIGNEDIN-CLS]`; 13-15 Nov Quality Score; 15 Nov Speed Insights; a cold Buy tap takes about 1.9 s at 360/4G [gh] |
| /packs and the pack website copy | "answer key" / "+ keys" removed from all user-visible website copy, for example "with marking guide"; guard test added; PDFs and `src/data` untouched (`#1667`) | **merged, live** | the pack PDFs themselves are untouched: decide only if Google flags the files |
| /packs (checkout) and the Board Pass checkout (signed-out sheet) | opens on "Buy for yourself" with the price + GST and one Pay button; "Buying for someone else?" keeps the old identifier box; ParentBoardPassSheet unchanged (`#1662`) | **merged, live** (signed-out /packs Buy shows "Buy for yourself ... Pay Rs353") | the owner's live phone check; `[FU-SELF-PAY-ADMIN-ATTACH]` |
| /packs?from=pay#my-packs (self-pay landing) | a self-pay buyer lands here; the trial-end screen, countdown bar and early strip are held for that load; receipt-email links carry the marker (`#1665`) | **merged, live** | the owner's live check of the sign-in routes; `[FU-META-FROM-PARAM]` |
| /packs, /pricing and the upgrade sheet (urgency strip) | boards countdown strip (date-phased, hidden from 16 Feb); on /pricing the founding line "Founding price ends 30 Nov - Rs1,917 + GST, then Rs2,499 + GST" (hidden from 1 Dec 00:00 IST); Mock and Bundle tile pre-board line on /packs (not date-gated) (`#1664`) | **merged, live** (signed-out check 320/360/1280) | `[FU-URGENCY-TILE-CLEANUP]`; the scorecard upgrade line and sale-moment offers have no slot (not built); the /pricing redesign must keep the strip and founding line |
| /for-parents | head preloads only its route chunk (24 -> 3) (`#1663`); /pricing and /practice-hub unchanged by that PR | **merged, live** | `[FU-FORPARENTS-INP]` |
| /practice-hub | the PDF export and the re-opened scorecard load on demand; preloads 44 -> 25 (`#1666`) | **merged, live** (owner signed-in check passed 09:33 IST) | none |
| Admin Purchases (`PurchasesCard`) | rows and totals for accounts in `TEST_ACCOUNT_EMAILS` show "ADMIN / TEST" and are excluded; no admin access granted (`#1661`) | **merged, live** (Railway env set) | the owner's real Rs58 phone test is not covered (offer: phone support) |
| Other surfaces | not moved by these 8 PRs (`#1660` is docs only) | unchanged | |

No grading surface moved.

> **2026-11-09 (daily, evening; written 11 Nov) - #1657 - #1658 (CLAUDE.md section 10).** Scope: the /packs My packs sample link for CBQ-only owners with no marked paper, and the first-purchase skeleton reserve. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling. Ads are not product surfaces; the "Study online" ad group is noted in SESSION_LOG only.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| /packs (My packs, "See a marked sample") | a CBQ-only owner with no marked CBQ paper now sees the intro line and the CBQ sample link in both layouts (before: only after a CBQ paper was marked) (`#1658`) | **merged, live** (desktop check at 1280 on lazytopper43: href is the CBQ PDF) | the owner's phone check at 360 (`[FU-PACKS-FIRSTBUY-PHONE-CHECK]`) |
| /packs (My packs first-purchase reserve) | owner known but no measured height for this width reserves a 322 px skeleton (`MINE_SKELETON_PX`) instead of one screen, in the static script, `readMineHint` and both prerendered snapshots; a first-time buyer's shop shifts about 190 px once (`#1658`) | **merged, live** (`window.__ltMineHint.px = 322` live) | `[FU-PACKS-FIRSTBUY-PHONE-CHECK]`; `[FU-PACKS-SIGNEDIN-CLS-MEASURE]`; parked `[FU-PACKS-FIRSTBUY-SKELETON-FILL]` |
| Other surfaces | not moved by these 2 PRs (`#1657` is docs only) | unchanged | |

No grading surface moved.

> **2026-11-09 (daily, second) - #1652 - #1656 (CLAUDE.md section 10).** Scope: "Saved ✓" on every pack file, the real marked CBQ sample on CBQ pack pages 2-3 with regenerated CBQ free samples and previews, the My packs sample link for CBQ-only owners, and the grading-failure wording. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| /packs (shop and My packs downloads) | "Saved ✓" on every pack file after a successful download, not only CBQ parts (`#1653`) | **merged, live** (Vercel deploy created by hand, see CURRENT_STATE) | `[FU-PACKS-PAPER-LINE-MERGE]`, `[FU-PACKS-CSS-BUDGET]` |
| /packs (My packs, "See a marked sample") | page-level link opens the CBQ sample when the student owns ONLY CBQ packs; any other mix keeps CT1 (`#1656`) | **merged, live** | `[FU-CBQ-SAMPLE-2-LIVE]` on a CBQ-only test account |
| CBQ pack pages 2-3 (CBQ pack PDFs) | marked CBQ sample `PK-M-RN-CBQ1` (28.5 / 32) with scorecard crops and a link to the hosted graded sheet; CBQ free samples and 12 previews regenerated (`#1654`) | **merged, live** | a live look at a bought CBQ Part 1 PDF and the hosted sheet URL |
| Answer Checker / grading transport error wording | the generic failure text reads "Couldn't reach the marking service. Please try again."; graders still swap it for their own fallback (`#1655`) | **merged, live** (wording only) | none |
| Other surfaces | not moved by these 5 PRs (`#1652` is docs only) | unchanged | |

No grading surface moved.

> **2026-11-09 (daily) - #1641, #1643 - #1645, #1649 - #1651 (CLAUDE.md section 10).** Scope: the Answer Checker first screen in in-app browsers, the PDF-pack-to-Board-Pass bridge (pack PDFs pages 2-3 and a QR, CBQ coded sets in parts, the Answer Checker reading `PK-` codes, My packs first on `/packs`), the stale-tab fix and the `/packs` collapsible redesign. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none (grading) | unchanged | the 6 Nov second-surface checks stay owed |
| Answer Checker in-app browsers (/check-improve) | static first screen for YouTube / Instagram / Facebook web views; the mark stays on screen (`#1641`) | **merged, live** (live in-app check: LCP 588-728 ms, CLS 0) | `[FU-INAPP-FOLLOWUPS-9NOV]` |
| Answer Checker, pack paper codes | reads a `PK-` code typed, in the file name, in PDF text or from the QR; CBQ sets carry codes (`#1643`) | **merged, live** (decode proven by the reviewer; a live upload with a PK code owed) | a live Answer Checker upload with a `PK-` code; `[FU-PACK-PDF-FOLLOWUPS-9NOV]` |
| Pack PDFs (bought packs) | pages 2-3 and a paper QR on every question paper; question-bank files drop the QR line (`#1644`, `#1650`) | **merged, live** | live signed-in download check at 360 and 1280 (a non-holder and a holder) |
| CBQ packs | 204 coded gradable sets, delivered in parts, 79 PDFs per pack (`#1643`) | **merged, live** | `[FU-CBQ-SAMPLE]`; regenerate the CBQ free samples and preview images |
| /packs (My packs) | My packs first with the panel on top; per-device height hint (`#1645`) | **merged, live** | `[FU-PACK-PANEL-FOLLOWUPS-9NOV]`; `[FU-PACKS-HOLDER-CARD-OWNER]` CLOSED (the owner's "Not now" snooze, no code change) |
| /packs (shop and My packs layout) | collapsible redesign: one CBQ card with a Maths/Science switch, folded Subject / Mock / Chapter group, per-pack collapsed rows (`#1651`) | **merged, live** (1280 signed-in run PASS; owner phone 360 PASS 15:09 IST) | buy-resume and guest-pay signed in; `[FU-PACKS-CSS-BUDGET]`; `[FU-PACKS-PAPER-LINE-MERGE]`; `[FU-PACKS-NONCBQ-SAVED]`; `[FU-PACKS-DOUBLE-PAY-DIALOG]` |
| Pack downloads in a stale tab | one guarded reload instead of "We couldn't prepare these files" (`#1649`) | **merged, live** | `[FU-PACKS-STALE-OTHER-PATHS]` |

No grading surface moved.

> **2026-11-08 (daily, second) - #1637 - #1647 (CLAUDE.md section 10).** Scope: Board Pass checkout guard, the CBQ chooser and Answer Checker a11y, the Answer Checker first paint, the island pages (Important Questions, CBQ chapters, NCERT Hub), selling copy, the pricing FAQ and the graded-sheet header (display and export only). **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none | unchanged | the 6 Nov second-surface checks stay owed |
| Checkout (Board Pass) | server refuses a second pass order from a covered account; open unpaid order reused (`#1637`) | **merged, live** | `[FU-ENTITLEMENT-PASSEND-FREE]`, the same-instant race |
| CBQ chooser and Answer Checker tabs | focus to the heading, `role=tab`/`aria-selected` (`#1638`) | **merged, live** | none |
| Answer Checker first paint (/check-improve) | fixed first demo question for first visits; phone LCP 4.30 -> 0.91 s (`#1639`) | **merged, live** | `[FU-MAIN-ENTRY-FAIL-BLANK]`, `[FU-CI-EARLYTAP-RESERVES]`, `[FU-PAINT-SHELL-1DEC-RECAPTURE]` |
| Island pages (/highly-probable, /cbq-class-10, /ncert-class-10) | no-React island for signed-out visitors; 2 JS requests, TBT 0 (`#1640`) | **merged, live** | `[FU-ISLAND-LIGHTHOUSE-POINTER]` |
| Selling copy, /pricing FAQ, Welcome | "CBSE examiner style marking", "your tutor", FAQ "How is my answer marked?" (`#1642`, `#1646`) | **merged, live** | `[FU-AI-DISCLOSURE-LINE]` |
| /packs, pack PDFs, Answer Checker pack codes, My packs panel | bridge to Board Pass (`#1644`, `#1643`, `#1645`) | **open, reviewed, NOT merged** | merge `#1644` -> `#1643` -> `#1645`; `[FU-MYPACKS-CLS]`, `[FU-CBQ-SAMPLE]` |
| Answer Checker in-app browsers | static paint for YouTube/Instagram/Facebook (`#1641`) | **open, delta PASS-WITH-FU, NOT merged** | quick fixes, delta, merge, live in-app check |
| Graded sheet header (all 6 callers) | right kind and marking date (`#1647`) | **merged, live** | `[FU-SHEET-DATE-WS-CACHE]`; re-download and re-host the sample |

No grading surface moved.

> **2026-11-08 (daily) - #1628 - #1635 (CLAUDE.md section 10).** Scope: checkout and GST (month-pass upgrade, state before Razorpay, past-sales lookup), /login, the practice hub, the CBQ chooser, the mobile bottom nav, the Answer Checker first paint, layout shift on three pages. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (grading), Worksheet, Chapter Test, Full Mock, Quick Practice | none | unchanged | the 6 Nov second-surface checks stay owed |
| Checkout and GST | month-pass `?buy=board_pass` upgrade start, state line before Razorpay, bell ignored while auth loads, past-sale "no record" path, @razorpay.com treated as no address (`#1628`) | **merged, live** | `[FU-BOARDPASS-SERVER-DUP-GUARD]`, `[FU-GST-TEST-ORDERS-14OCT]`, `[FU-RESEND-PRO]` |
| /login | static first paint, then a stable LCP (`#1630`, `#1631`); mobile LCP 3.2 s -> 0.9 s | **merged, live** | `[FU-PAINT-SHELL-1DEC-RECAPTURE]` (static paint switches off 1 Dec 00:00 IST) |
| Answer Checker first paint (/check-improve) | static first frame for signed-out first visits (`#1635`); desktop LCP 4.0-4.6 s -> 0.54-0.74 s | **merged, live** | `[FU-PAINT-SHELL-1DEC-RECAPTURE]`, `[FU-CI-SESSION-FLASH]`, `[FU-CHECKIMPROVE-TABS-ARIA]` |
| Practice hub and CBQ chooser | taps navigate after paint, INP 184-216 -> 24 ms (`#1632`); chooser CSS on first open (`#1633`) | **merged, live** | `[FU-CBQ-CHOOSER-A11Y]`, `[FU-CBQ-CHOOSER-50MS]` |
| Mobile BottomNav | pressed tab at once, navigate after paint, route prefetch (`#1634`); 16-40 ms (were 440-1168 ms) | **merged, live** | none |
| Layout-shift pages (CBQ landing, Answer Checker desktop, /for-parents) | offer card and placeholders hold their space (`#1629`) | **merged, live** | `[FU-FORPARENTS-FIRST-PRICE-TEST]`, `[FU-PRICING-MYPACKS-REDIRECT-CLS]` |

No grading surface moved.

> **2026-11-07 (daily, second) - #1625 - #1626 (CLAUDE.md section 10).** Scope: checkout and GST invoicing (now live), past-sales invoices, /pricing hash links, ?buy= links, /packs#invoices, the signed-out bell, CLS on CBQ / browse / chapter-test. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker, Worksheet, Chapter Test, Full Mock, Quick Practice | none | unchanged | the 6 Nov second-surface checks stay owed |
| Checkout and GST invoices | flags switched ON 7 Nov about 21:00 to 22:00 IST (`GST_INVOICE_ENABLED=1`, `GST_INVOICE_EMAIL_DAILY_CAP=10`, `VITE_GST_STATE_FIELD=1`); two Rs 58 test purchases verified Karnataka and Maharashtra invoices | **LIVE** | `[FU-GST-BUY-LINK-STATE-HIDDEN]`, `[FU-RESEND-PRO]` |
| Past-sales invoices (/invoice-details, admin Past sales) | admin "Past sales" list, signed 1-tap state + PIN form, gapless `LT/26-27` series, one reminder after 5 days (`#1625`) | **merged, live** | re-click "Send state forms" on 8 Nov (3 buyers); one real form submit end to end |
| /pricing hash links, ?buy= links, /packs#invoices, signed-out bell, CLS on CBQ / browse / chapter-test | hash CLS 0.278 -> 0.003, #my-packs redirect, sheet preload, bell to /login, 360 px CLS fixes, invoices scroll (`#1626`) | **merged, live** | regression on trunk `6f578d2b`; `[FU-PENDINGBELL-AUTH-LOADING]`, `[FU-CBQ-H1-RESERVE]`, `[FU-BROWSE-SLOT-COLLAPSE]`, `[FU-PACKS-MYPACKS-SIGNEDOUT]` |

> **2026-11-07 (daily) - #1619 - #1623 (CLAUDE.md section 10).** Scope: build output (chunks, router), checkout and invoicing (dark), signed-out notes / NCERT / Exemplar solution pages. **No grading surface moved (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker, Worksheet, Chapter Test, Full Mock, Quick Practice | none | unchanged | the 6 Nov second-surface checks stay owed |
| Checkout (state + PIN) and GST invoices | state / PIN fields, gapless `LT/26-27` invoices, CGST/SGST vs IGST, PDF on /packs, admin GSTR-1 CSVs (`#1619`); PIN required, uid-bound state, Issue-now contact and receipt re-send, attempt cap (`#1623`) | **merged, DARK** (`GST_INVOICE_ENABLED`, `VITE_GST_STATE_FIELD` OFF) | rotate `INVOICE_LINK_SECRET`; one real test payment after switch-on; `[FU-GST-PAST-SALES-INVOICES]` |
| Notes, NCERT and Exemplar solution pages (signed out) | no-React island (`#1621`); kill switches `?app=1`, `LT_ISLANDS=0`; signed-in gets the full app | merged, live | 360 / 1280 check; `[FU-ISLANDS-KNOWN-BEHAVIOURS]`, `[FU-ISLANDS-PHASE-2]` |
| Site-wide speed (build) | vendor-react / vendor-firebase chunks, entry budget 155,116 B gz (`#1620`); react-router production build (`#1622`) | merged, live | `[FU-SPEED-2A-RETRY]`, `[FU-SPEED-NEXT-BY-TRAFFIC]`, `[FU-REGRESSION-BASELINE-LIVE-ISSUES]` |

> **2026-11-06 (daily, covers 5 Nov, 6 Nov and early 7 Nov IST) - #1573 - #1617 (CLAUDE.md section 10).** Scope: the grader (five PRs), every scorecard, every money surface (GST), packs, the NCERT Hub, Science NCERT and Exemplar solutions, Important Questions pricing, /browse, sign-in, navigation and site speed. **GRADING BEHAVIOUR MOVED on all six surfaces through `#1575`, `#1583`, `#1584`, `#1585`, and on the Answer Checker (both paths) through `#1582` (CLAUDE.md section 4a; table in CURRENT_STATE).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (single question) | `#1575`, `#1582`, `#1583`, `#1584`, `#1585` | merged | live check (AP question for `#1585`; equal-form answer for `#1583`; skeletal equation for `#1584`) |
| Answer Checker (multi-question upload) | as above; scorecard section / type lens "as read from your paper" (`#1579`); tutor return to the same paper (`#1576`) | merged | WS-M-MIX-02 Q25 (`#1585`); skeletal equation (`#1584`) |
| Worksheet | `#1575`, `#1583` (with the bank-key equivalence guard), `#1584`, `#1585`; scorecard lens (`#1579`) | merged | WS-M-MIX-05 re-upload (`#1583`); skeletal equation (`#1584`) |
| Chapter Test / Full Mock | written part: `#1575`, `#1583`, `#1584`, `#1585`; real bank section on the scorecard (`#1579`); tutor return (`#1576`) | merged | none beyond the second-surface checks above |
| Quick Practice | `#1575`, `#1583`, `#1584`, `#1585` (batch at Finish); `#1582` only for a row with no meta (0 found) | merged | none |
| **NCERT Hub** (`/ncert-class-10`, was "NCERT Books") | renamed; subject / chapter picker; one honest chapter card; breadcrumb (`#1606`); Practice segmented row + 5th Home card (`#1607`); "About these books" removed (`#1611`) | **merged, live** | check at 360 / 1280 |
| **Science NCERT solutions** (`/ncert-solutions/<science-slug>`) | pilot Ch 1, 5, 11, 60 rows (`#1602`); 9 more chapters, 150 rows, figures (`#1605`); SI-unit typed verdicts (`#1604`) | **merged, live** (Heredity has no NCERT page) | `[FU-SCI-SOLUTIONS-BANK-REPAIR]`, `[FU-SCI-UNITS-NONE-CASES]`, `[FU-SCI-PAGES-INDEXING]` |
| **Science Exemplar solutions** (`/ncert-exemplar/<science-slug>`) | 11 pages, 166 rows (`#1609`); NCERT <-> Exemplar sibling links | **merged, live** (no page for Magnetic Effects or Our Environment) | as above |
| **Important Questions pricing** (`/highly-probable/10/*`) | one buying block, at the end, collapsed, Pay on the row (`#1612`, reverses IQ-PACKS-1); styles in the markup (`#1614`) | **merged, live** | none |
| **GST on every money surface** (/pricing, /packs, pack pop-up, checkout, /for-parents, month pass, top-ups, abandoned-checkout email, admin rows) | "Rs X + GST" tags, Pay shows the total, server charges base + 18 % for orders from 00:00 IST 7 Nov (`#1560`); prerender re-captured (`#1613`) | **merged, LIVE** | Razorpay amount check without paying; `[FU-GST-INVOICE-1]` |
| **Packs** (/packs, pop-up) | no deleted-syllabus rows (`#1580`); CLS fixed (`#1588`); "Questions" row held while counting (`#1616`); "+ GST" (`#1560`) | **merged** | `[FU-PACKS-ENABLED-PREVIEW-ENV]` |
| **/browse card and subtitle** (signed out) | visitor card (`#1578`); "What is LazyTopper?" removed (`#1610`); subtitle "Sign in to explore everything for free (7 days)." (`#1615`) | **merged, live** | none |
| Navigation | Pricing in the bottom bar and desktop panel (`#1577`) | merged | `[FU-BOTTOM-NAV-LATE-GROWTH]`, `[FU-DESKTOP-MI-SIDEBAR-SHIFT]` |
| Checkout / Me/Progress | one-tap signed-in Pay (`#1574`); no lock flash (`#1573`); parent wording (`#1589`); guest checkouts in admin (`#1590`) | merged | none |
| CBQ landing (`/practice-hub?cbq=1`) | free-first order (`#1591`); manifest picker (`#1587`); no freeze on chapter tap (`#1592`) | merged | `[FU-PRACTICE-HUB-CBQ-CLS]`, `[FU-SPEED-HUB-2-RECHECKS]` |
| Sign-in (/login) | in-app Google -> Chrome, OTP fixes, real error codes (`#1593`); abandon events (`#1601`); slot held (`#1598`) | merged | read `login_abandon` |
| Science notes | key-terms card (`#1599`) | merged | none |
| Site-wide speed | `#1588`, `#1594`-`#1598`, `#1600`, `#1603`, `#1608`, `#1614`, `#1616`, `#1617` | merged | `[FU-VITE-MANUALCHUNKS-ISLANDS]`, `[FU-POST-DEPLOY-CACHE-WARM]` |

> **2026-11-04 (daily, third) - #1550 - #1571 (CLAUDE.md section 10).** Scope: Answer Checker (detect read, marks, sections, MCQ reading, banner), Worksheet (MCQ reading, codes, upload later), Chapter Test and Full Mock (code uniqueness, record saving), packs (previews, sample), Settings fair-use card, /for-parents, navigation, trial-end screen, sign-up trial and attribution. **GRADING BEHAVIOUR MOVED on the Answer Checker (`#1558`, `#1559`, `#1570`) and the Worksheet (`#1567`); Chapter Test, Full Mock and Quick Practice did not move (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (single question) | derived keys never override the grader (`#1558`); section marks by rule, chip locked at 1 for an objective question, server guard (`#1559`); section order (`#1570`); answer source only on check-improve requests (`#1566`) | merged; regrade of WS-M-MIX-02 verified on the owner account (41/51, then 51 total) | second-surface live check: a single-question MCQ upload |
| Answer Checker (multi-question upload) | as above, plus `PaperMarksEditor` before grading and summary rebuilt from final marks (`#1559`) | merged; live-verified on the owner account | second surface (Worksheet) |
| Answer Checker banner "grade on its own page" | offer for own WS- / CT- / FM- paper (`#1561`); code in PDF title and QR decode (`#1563`); shown only for the same paper (`#1571`) | merged; 3 Nov WS-M-MIX-02 PDF shows no banner (verified 23:20) | fresh worksheet shows the banner at 360 / 1280; `[FU-GRADE-ROUTE-3-NO-COUNT]` |
| Worksheet | MCQ near-copy / wrapped / Assertion-Reason reading (`#1567`); unique codes, upload later, reminders (`#1556`); QR and title code (`#1563`); save-failed event (`#1566`) | merged | Worksheet upload with bank keys and a "(b) <near copy>" answer |
| Chapter Test | unique code mint, record never overwrites a different paper, page follows a move (`#1562`); graded-sheet download survives the tutor (`#1555`) | merged | live round trip incl. offline submit; `[FU-RECORD-SAFE-TWO-TAB-RACE]` |
| Full Mock | as Chapter Test (`#1562`, `#1555`); `?upload=<code>` deep link (`#1561`) | merged | as Chapter Test |
| Quick Practice | none (saves still work under `#1562`'s identity rule) | unchanged | none |
| Packs (window, previews, sample) | window layout (`#1551`); own previews, 54 images (`#1569`); "Free sample" second button and one follow-up email (`#1565`) | merged | previews at 360 / 1280; `[FU-PACK-DELETED-SYLLABUS-ITEMS]` |
| Settings > Your limits / fair-use | one monthly bar, daily line from 75 % (`#1557`) | merged; Railway 5-hour / week windows off | check at 360 / 1280 |
| /for-parents | real Pay for the Board Pass and Buy on all six packs (`#1554`) | merged | live-verify |
| Navigation and account menu | desktop menu says Board Pass, duplicate back links removed (`#1552`) | merged | none |
| Trial-end screen and sign-up trial | trial-end offer with real deadline (`#1553`); sign-up trial retried and restorable (`#1564`) | merged | one real sign-up incl. Firestore blocked |
| Sign-up attribution (admin) | `gbraid` / `wbraid`, tagged beats untagged, label "Google Ads (YouTube/Demand Gen)" (`#1568`) | merged | ad-side URL suffix (`[FU-ADS-DEFERRED-4NOV]`) |
| "Code sent" messages | masked target and "Change it" (`#1550`) | merged | none |
| Pricing, packs and checkout ("+ GST") | `#1560` built and reviewed | **OPEN, not merged** (owner deferred 21:29 IST) | rollout moment, then prerender re-capture and a Razorpay amount check |

> **2026-11-04 (daily, second) - #1533 - #1548 (CLAUDE.md section 10).** Scope: checkout ("Who will use it?"), payment thank-you / account creation, sign-in (/login and thank-you email code), every page header (NAV-1), Premium lock pages and gates, /pricing, /packs and My packs, parent pay page, pack offers to Board Pass owners. **The Answer Checker's grading and the other five grading surfaces are unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed (CLAUDE.md section 4a). Grading surfaces: NONE moved.** No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Checkout (every Pay / Buy button) | review fixes, enumeration hardening (`#1533`); no-account hotfix (`#1537`); second-box label (`#1538`); Board Pass owners pay for packs on "For: you" (`#1540`) | merged; `CHECKOUT_WHO` flags ON | owner T3-T6 |
| Payment thank-you / account at payment | account created at payment, "It's for me" / "Send it to my child" (`#1539`); email case gets a 6-digit code (`#1545`) | merged; LIVE (pay-first 08:50 IST, email code 14:32 IST) | `[FU-CODE-SENT-NAMES-TARGET]`, `[FU-RAZORPAY-CONTACT-OPTIONAL]` |
| Sign-in (/login) | "Sign in with email code" door (`#1545`); email-link finish (`#1539`) | merged; LIVE | `[FU-CODE-SENT-NAMES-TARGET]` |
| Every page header (NAV-1) | "← <parent>" + "⌂ Home" row, logo goes Home, paid chip never "Premium" (`#1546`) | merged | `[FU-NAV1-DUPLICATE-BACK-LINKS]`, `[FU-DESKTOP-ACCOUNT-MENU-SHARE]` |
| Premium lock pages (Answer Checker, Worksheet marking, AI tutor) and UpgradeSheet | Board Pass card leads, "Continue with Basic" (`#1543`); pack-owner line, 402 titles, CBQ bonus spent (`#1541`) | merged | live-verify 360/1280 |
| /pricing | Basic line "limited practice" with real caps (`#1534`); no Board Pass price or pay button for a running till-boards owner (`#1540`, `#1542`) | merged | `[FU-PRICING-META-PREMIUM]` (carried) |
| /packs and My packs | "Your Board Pass is active until" line (`#1542`); parent ask/QR in every pack pop-up (`#1542`); server re-download enforcement, ended pack leaves My packs (`#1544`) | merged | `[FU-ENDED-PACKS-NOTE-MOUNT]` |
| Parent pay page | pays for one specific pack; "Board Pass" naming (`#1542`) | merged | live-verify |
| Pack offers to Board Pass owners | success screen, download moments, graded Full Mock, Me / Progress; 1-day "Not now" (`#1540`) | merged | live-verify |

> **2026-11-04 (daily) - #1514 - #1531 (CLAUDE.md section 10, once a day).** Scope: /pricing, /practice-hub?cbq=1 and /check-improve ad landings (signed-out), /packs, home header links, checkout, Login, trial display, student emails. **The Answer Checker's grading and the other five grading surfaces are unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling. Grading surfaces: none moved.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /pricing (rebuilt) | Option B v3: Board Pass first, CBQ Packs right after, four prices up front, comparison Board Pass vs CBQ Pack vs Bundle, sticky bar reworked, one name "Board Pass" (`#1525`); pack links keep subject and chapter (`#1527`) | merged | `[FU-PRICING-B-CLEANUP]`, `[FU-PRICING-META-PREMIUM]`, owner confirms the "practice sets" Basic line |
| /practice-hub?cbq=1 (landing) | signed-out sees the CBQ offer first, picker opens on tap (`#1524`); compact CBQ card (`#1520`) | merged | ads review |
| /check-improve (signed-out landing) | one-line Board Pass-first offer (`#1520`) | merged | ads review |
| Home header links (`Welcome.tsx`) | "PDF packs" links go to `/pricing#packs` (`#1529`, scoped owner-approved edit) | merged | none |
| /packs | sample-to-buy button, Bundle then CBQ order, wall offers matching pack (`#1514`, `#1518`); credit copy removed, March 2027 date (`#1522`); no bottom menu signed out (`#1517`) | merged | `[FU-PACKS-FAQ-LEGACY-DATE]`, `[FU-REDOWNLOAD-DATE-SERVER]` |
| /packs#my-packs | "Your <pack> is ready" banner and toast (`#1523`); new accounts return here (`#1515`) | merged | `[FU-PACK-READY-LIVE]` |
| Checkout (every Pay / Buy button) | "Who will use it?" sheet (`#1531`) | merged DARK, both flags unset | `[FU-CHECKOUT-WHO-2]`, owner Rs 49 live test |
| Login and trial display | "Signing you in..." screen (`#1521`); slow phone clock fix (`#1516`) | merged | `[FU-SIGNIN-FLASH-LIVE]` |
| Student emails | founding email from 3 Nov (`#1519`); pack links to /pricing (`#1527`) | merged; flags on | `[FU-FOUNDING-EMAIL-WATCH]` |

> **2026-11-03 (daily) - #1494 - #1512 (CLAUDE.md section 10, once a day).** Scope: landing page header, /pricing, /packs, the CBQ hub and chapter pages, Login and Google sign-in, desktop trial strip, the parent-pay message, Byte (Start-here guide), the desktop account menu, Me / Progress, student emails, and the legal pages. **The Answer Checker's grading and the other five grading surfaces are unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed (CLAUDE.md section 4a).** No scope was discovered; no surface's Scope moved to Settling. Pay by phone (2 Nov row below) is LIVE, not dark.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Landing page (signed-out `/`, `Welcome.tsx`) | "Pricing" and "PDF packs" header links, "See plans & prices" hero link (`#1507`); Log in kept fully visible down to 320 px (`#1512`) | merged; live-verified 3 Nov at 360 / 1280 px [coordinator] | none |
| /pricing | testimonial video under the Board Pass card, Pay the only primary button, waitlist folded (`#1506`); `#cbq` scroll fixed (`#1510`) | merged; live-verified | `[FU-TESTIMONIAL-JSONLD]` |
| /packs | testimonial under the hero (`#1506`); Bundle tile first at 640 px and under (`#1510`); core no-refund sentence and "Cancellation Policy" link (`#1499`); CBQ cover and Bundle copy fixes (`#1495`) | merged; live-verified; the `#1510` sample-buy button not done | `[FU-PACK-SAMPLE-BUY-BUTTON]`, `[FU-AD-LANDING-WORDING-SWEEP]`; PACKS-CONVERT-1 in flight |
| CBQ hub and chapter pages (`/cbq-class-10`) | reworded: step-by-step explanations, no "answers" or "solutions" (`#1503`); price line and Buy Maths / Science CBQ above the fold, one-tap links (`#1508`) | merged; hub live-verified | Wed 4 Nov expert call |
| Login and Google sign-in | no false desktop timeout, phone first on phones, rescue after a failed Google attempt (`#1504`); Google by full-page redirect, LIVE for everyone about 12:20 IST (`#1505`); returning number opens sign-in (`#1496`); buy-intent line "Sign in to finish buying ..." (`#1510`); phone paste fix (`#1505`) | merged; redirect live | `[FU-GOOGLE-REDIRECT-WATCH]`, `[FU-GUEST-SIGNIN-RETURNING-LIVE]` |
| Trial UI (desktop days 1-3) | new `TrialEarlyStrip` with Pay, Ask a parent to pay, Not today (`#1509`); trial length and start unchanged | merged; live-verified | `[FU-TRIAL-STRIP-ANALYTICS]` |
| Parent-pay message | one real-results line from the student's own 30-day results when marks were lost (`#1509`) | merged; live-verified with an owner test account | none |
| Pay buttons (download wall, trial-end screen, countdown bar, upgrade popup, fair-use panel) | Pay goes to `/pricing?buy=board_pass` (`#1510`) | merged | live check of each wall |
| Phone pay sheet and guest pay routes | purchase events after server confirmation (`#1510`); existing-number path (`#1496`); **LIVE since the 2 Nov flags** | live | `[FU-GUEST-PURCHASE-GA4-LIVE]` |
| Byte (Start-here guide) | CBQ intent from a `/cbq-class-10` landing or a "cbq" campaign; new `cbq_pack` option (`#1508`) | merged | `[FU-BYTE-CBQ-LIVE]` |
| Student emails (nudges, trial-ending) | 08:00-21:00 IST window (`#1498`); pack nudge (`#1494`, flag off); buyers first under the cap (`#1497`); abandoned-checkout email (`#1511`, **dark**) | merged | `[FU-PACK-NUDGE-LIVE]`, `[FU-CHECKOUT-NUDGE-LIVE]`, `[FU-EMAIL-FLAGS-UNVERIFIED]` |
| Desktop account menu and Me / Progress | "My packs" row and card, owners only (`#1500`) | merged | `[FU-MY-PACKS-LIVE]` |
| Legal pages and footers (/legal/refund, /legal/terms) | "Cancellation Policy" label and one no-refund wording (`#1499`); Board Pass naming, Month Pass wording, pack-stamp text (`#1506`) | merged | none |
| Answer Checker, Worksheet, Chapter Test, Full Mock, Quick Practice (grading) | unchanged | - | none |
| PDF pack covers | `#1495` kicker fix only (subject named once); `[FU-CBQ-COVER-KICKER]` closed; moved, no cell change | merged | none |
| Admin - Students, Tutor, Important Questions pages, Exam Trends | not touched today; no cell change | - | none |

> **2026-11-02 (daily) - #1479 - #1492 (CLAUDE.md section 10, once a day).** Scope: the shared results scorecard (buying block), packs and pricing pages, Important Questions pages, PDF covers and samples, sign-in telemetry, first-action ladder, the CBQ tutor gate, the admin Students source column, and the pay-by-phone sheet. **The Answer Checker's grading and the other five grading surfaces are unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed (CLAUDE.md section 4a).** Surfaces that show the buying block received a presentation prop only. No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| /packs | tile Buy buttons with one-tap `?buy=<sku>&t=<target>` (`#1487`); free sample links (`#1485`); Pre-boards pick badge on the Bundle tile until 20 Dec (`#1491`) | merged 2 Nov | `[FU-OFFERS-V2-LIVE]`, `[FU-PACKS-BUNDLE-CHAPTERS]` |
| /pricing packs strip | Bundle badge (`#1491`); sample links (`#1485`); `?buy=board_pass` one-tap (`#1487`) | merged | `[FU-OFFERS-V2-LIVE]` |
| Results scorecards (Answer Checker single and multi, Worksheet, Chapter Test, Full Mock, Quick Practice) | one buying block: Board Pass then packs by price (`#1487`); Full Mock offers the Mock Pack (`#1486`); earlier buying row (`#1483`). Presentation only | merged | live-verify on two paths (`[FU-OFFERS-V2-LIVE]`) |
| Important Questions pages (/highly-probable/10/Maths, /Science) | offers block under the intro and at the end (`#1489`) | merged | re-check Search v2 purchases 2-3 days after deploy |
| PDF pack covers | Clean Print white cover (`#1492`) | merged | `[FU-CBQ-COVER-KICKER]` |
| Admin - Students | source column names Google Ads sign-ups (`#1490`) | merged | `[FU-ADMIN-SRC-GADS-LIVE]` |
| Phone pay sheet and guest pay routes | pay with phone, claim by same number (`#1488`) | merged, **dark until the three flags are on** | owner sets flags; `[FU-PAY-PHONE-LIVE]` |
| Sign-in (Login) | YouTube in-app guidance, 45 s popup timeout, telemetry (`#1481`) | merged | `[FU-AUTH-SIGNAL-LIVE]` |
| Answer Checker entry / Home first action | saved free-check result after sign-up (`#1482`); reliable first-action ladder; sign-up from /pricing, /packs lands on Home (`#1484`) | merged | `[FU-ACT-FIRST-LIVE]` |
| Tutor gate | CBQ Pack owners reach 3 tutor questions (`#1480`) | merged | `[FU-CBQ-TUTOR-GATE-LIVE]` |
| Public notes pages | honest authored-prompt label (`#1479`) | merged | `[FU-NOTES-AUTHORED-LIVE]` |
> **2026-11-01 (daily) - #1463 - #1475 (CLAUDE.md section 10, once a day).** Scope: the Tutor (memory, stickiness, key letters, CBQ allowance, polish, figure), the Answer Checker ladder (entry only), checkout rescue, analytics (Ads conversion), PDFs, WhatsApp on buying pages, SEO heads. The Answer Checker's grading is unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | key-dispute reply, subscripts (`#1470`); NCERT figure (`#1471`); CBQ allowance (`#1472`); picked option + lastSeen (`#1474`); daily fix, one-tap check, trial summary (`#1475`); key letters (`#1473`) | merged 1 Nov | `[FU-CBQ-TUTOR-TASTE-LIVE]`, `[FU-TUTOR-MEM-LIVE]`, `[FU-TUTOR-STICKY-LIVE]` |
| Home | "Fix 3 lost marks" card (`#1475`) | merged | `[FU-TUTOR-STICKY-LIVE]` |
| Public CBQ / board-question pages | step ends "Answer: (X)" (`#1473`); FAQ JSON-LD on /cbq-class-10 (`#1464`) | merged | `[FU-TUTOR-KEYS-PUBLIC-PAGES]` |
| Answer Checker one-minute ladder | leads every non-CBQ ad arrival (`#1463`) | live | read GA4 share |
| Pricing / packs checkout | rescue card after a closed checkout, failure reasons (`#1465`); WhatsApp buying openers (`#1469`) | live | live-verify `#1465` |
| Analytics | Google Ads purchase conversion (`#1466`) | live; Ads Purchase goal Active | none |
| PDFs | IITian footer and cover badge (`#1468`) | live | none |
| Admin - Students | tutor use line (`#1470`); new events labelled (`#1472`, `#1475`) | merged | none |


> **2026-10-31 (daily) - #1445 - #1458 (CLAUDE.md section 10, once a day).** Scope: pricing and checkout, the parent page and report, the Answer Checker ladder (navigation and entry only), the tutor's dispute detection, the admin Students page, Exam Trends weightage, nudge emails. The Answer Checker's grading is unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Live results [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Pricing / checkout (/pricing, Welcome, /for-parents, pay routes) | Board Pass fixed Rs 1,917 to 30 Nov then Rs 2,499; month pass retired for new buyers from 1 Nov 00:00 IST; Rs 599/999 hidden (`#1458`); supersedes month-first order (`#1454`) | live 22:45 IST; month gate not yet observed | `[FU-PRICE-FIXED-AFTERCHECKS]` |
| Checkout - ask a parent | "Ask a parent to pay" replaces forward link (`#1454`) | live | none |
| Parent report PNG and page | redesign (`#1455`); paid student hides buy asks (`#1457`) | `#1455` live; `#1457` merged | `[FU-PARENT-PAID-LIVE]` |
| Answer Checker one-minute ladder | mobile nav clearance (`#1446`), start after sign-up (`#1449`), "5 more like this" (`#1451`), Challenge a friend (`#1456`) | live per merge; friend challenge live signed-out | `[FU-FRIEND-CHALLENGE-SIGNED-IN-ARRIVAL]` |
| Tutor | dispute detection broadened (`#1445`) | live per merge | none new |
| Admin - Students | Purchases card (`#1447`, `#1448`), abandoned checkouts (`#1454`) | live, used 31 Oct | `[FU-PURCHASES-REFUNDED-SHOWN-PAID]` |
| Exam Trends | weightage = CBSE 2026-27 unit marks (`#1453`) | live | `[FU-EXAM-TRENDS-MARKS-SPLIT-SOURCES]` |
| Packs page | taglines and CBQ positioning (`#1452`) | live | none |
| Nudge emails | comeback kind (`#1450`) | enabled on Railway | read first sends |


> **2026-10-30 (daily, part 3) - #1439, #1441 - #1443 (CLAUDE.md section 10, once a day).** Scope: the Tutor (anchor and key trust), the admin Students page, the Start-here and First-session cards. The Answer Checker is unchanged: no mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Live results [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor - question anchor | full stem, options, key, steps, pick and verdict sent on every turn from Quick Practice (card, scorecard, signed-out hop) and Worksheet / Chapter Test / Full Mock scorecard rows (`#1442`) | live; reviewed PASS-WITH-FOLLOW-UP | `[FU-KEYDISPUTE-QID-VALIDATION]` |
| Tutor - key trust | source label, EVIDENCE rule, hidden keyflag stripped, stale `returnedWork` dropped (`#1443`) | live; verified on prod by the coordinator | `[FU-RETURNEDWORK-STEM-MATCH]` |
| Admin - Disputed answer keys | card plus GET/resolve routes; reports in `keyDisputeReports` (`#1443`) | live per merge | `[FU-KEYDISPUTE-ADMIN-CARD-LIVE]` |
| Start-here card, focus view, Home First-session card | "ADMIN PREVIEW" pill, desktop and mobile (`#1441`) | live per merge | none |
| Ops report label | "Answer Checker" (`#1439`) | merged | none |
| Answer Checker (/check-improve) | unchanged | - | none |


> **2026-10-30 (daily, part 2) - #1434 - #1438 (CLAUDE.md section 10, once a day).** Scope: the Answer Checker page (`/check-improve`; old name Check & Improve), Home's Byte, the tutor wording, `llms.txt`. No mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Live results [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Answer Checker (/check-improve) - one-minute ladder | tap MCQ, typed 2-mark, photo CTA under the score; `one_min_*` events (`#1434`) | live; signed-in path live-verified on a fresh account | `[FU-ONE-MIN-SIGNED-OUT-GRADE]` |
| Home - Byte "Check one answer" | goes to `/check-improve` and starts the ladder (`#1435`, retry window `#1436`) | live; desktop PASSED | `[FU-HOME-LADDER-PHONE]` |
| Answer Checker name in the UI, `llms.txt`, prerendered snapshots | rename from Check & Improve (`#1437`) | live; sidebar and `/check-improve` verified | none |
| Tutor | prompt and reply say Answer Checker; intents accept both names (`#1438`) | live per merge | `[FU-PREV-OFFERED-CHECK-RE-BOUNDARY]` |
| Ops report label | `RENAME-OPS-1` | in flight, not merged | merge |

> **2026-10-30 (daily) - #1422 - #1432 (CLAUDE.md section 10, once a day).** Scope: the Tutor, the new CBQ pages, `/for-parents`, the pack pop-up, GA4 purchase tracking, `llms.txt`, and CI (test-only). No mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Facts from PR records [git/gh]; live results [coordinator].

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | NCERT honesty, one-word Hinglish, board weightage (`#1422`); clean caption and `Now on` divider (`#1426`); paper mistakes quoted via bank stem (`#1431`) | live per merge; live test PASSED 30 Oct about 13:40 IST on the owner's Premium account [coordinator] | `[FU-TUTOR-STEMS-E2E-TEST]`, `[FU-TUTOR-STEMS-SUBPART]` |
| CBQ pages (`/cbq-class-10`, `/cbq-class-10/:slug`) | new hub plus 26 chapter pages (`#1427`); Premium, pack, free order, 13/26 counts, real 404 for an unknown slug (`#1429`) | live; hub INDEXED, 404 live-verified [coordinator] | `[FU-GSC-CHEM-REACTIONS-RETRY]`; 2 Nov ads landing-page comparison |
| `/for-parents` | packs shown to paid Premium too (`#1430`) | live per merge | phone-width look (from earlier) |
| Pack pop-up and pack copy | Formats row unclipped, "Short answer" added (`#1423`); Bundle "All 26 chapters" (`#1429`) | live per merge | none new |
| GA4 purchase events | one `purchase` per verified pack payment, item price and quantity (`#1425`) | live per merge | read GA4 revenue against captured payments |
| `llms.txt` | markets Premium, CBQ Packs, PDF packs (`#1424`); hub links (`#1429`) | live per merge | none new |
| CI | flakes fixed (`#1428`, `#1432`); test-only | green on trunk | `[FU-ME-V7-VACUOUS-ABSENCE]` |

> **2026-10-30 (daily add-on to #1416) - #1417 - #1418 (CLAUDE.md section 10).** Scope: the Tutor only. No mark, mistake type, departure rule, objective clamp or grading prompt rule changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | progress read as marks scored, deterministic Hinglish, history hygiene, human tone, `**bold**` rendering, `from=` opener stores the pick (`#1417`); kind trend labels (`#1418`) | live per merge; live student test passed on the owner's Premium account, 30 Oct 00:30-02:00 IST [coordinator] | `[FU-TUTOR-HINGLISH-DETECTOR-TOKENS]`, `[FU-TUTOR-CHAPTER-WEIGHTAGE]` |

> **2026-10-29 (daily, part 2) - #1409 - #1410 - #1411 - #1412 - #1413 - #1414 - #1415 (CLAUDE.md section 10, once a day).** Scope: `/for-parents`, `/pricing`, `/packs`, the pack price links on every surface, the Tutor, and the prerender price guard. No mark, mistake type, departure rule, objective clamp or grading prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from the PR records; **[coordinator]** come from the dispatch spec. Written at trunk `d04bb1e8` (= `#1415`). The rows below ADD to the 2026-10-29 (daily) block.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/for-parents` | packs section (`#1409`), hero link and band, section moved before the video (`#1411`), all packs not only CBQ (`#1413`); links now to `/pricing` (`#1414`) | live per merge [coordinator]; prices render after mount; hidden for paid Premium | `[FU-PARENTS-PAID-HIDDEN]`; phone-width look |
| Pricing (`/pricing`) | the shop is embedded: CBQ band and four pack tiles open the shared pop-up for every account including paid Premium; `?buy=&t=` resume (`#1414`) | live per merge | owner purchase test; `[FU-PACKVIEW-SURFACE]` |
| `/packs` | same shop via `PacksShop`; signed-out Buy resumes after sign-in (`#1412`, `#1414`); stays the ad landing | live per merge | owner live-verify of the resume |
| Pack price links (Practice, walls, footer, Byte, promo card) | repointed to `/pricing#packs` (`#1414`) | live per merge | none new |
| Tutor | knows worked concepts, untouched concepts, before-to-now progress, recent mistakes with bank stems; Hinglish mirroring (`#1415`) | live per merge; the six live checks of the PR body are owed | `[FU-TUTOR-PICK-HISTORY]`, `[FU-TUTOR-PAPER-STEMS]`, `[FU-TUTOR-CONCEPT-LASTSEEN]` |
| Prerender snapshots | price guard over both variants (`#1410`); `for-parents` and `packs` recaptured (`#1409`, `#1414`) | CI-enforced | `[FU-PRERENDER-FORPARENTS-PRICE-AFTER-30NOV]` |

> **2026-10-29 (daily) - #1405 - #1406 - #1407 (CLAUDE.md section 10, once a day).** Scope: `/packs`, `/pricing` (CBQ band), the Practice hub, Quick Practice results, Home, `/check-improve`, the Byte guide, and the admin Students page. No mark, mistake type, departure rule, objective clamp or prompt rule changed. No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from the PR records; **[coordinator]** come from the dispatch spec. Written at trunk `001dcea5` (= `#1407`). The rows below ADD to the 2026-10-28 block.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/packs` | CBQ hero at `#cbq`, Maths and Science CBQ Packs Rs 199 (`#1407`) | live per merge [coordinator] | `[FU-CBQ-BAND-PREMIUM-PACKS-PAGE]` (paid Premium still sees the hero); phone-width look |
| Pricing (`/pricing`) | gold NEW-CBQ band after Premium, before other packs (`#1407`) | live per merge | band can flash before subscription hydrates (same FU) |
| Practice hub | lazy PackPromoCard (`#1406`) | live per merge; signed-out, trial, Basic only | `[FU-PACK-PROMO-IMPRESSION-EVENT]` |
| Home | PackPromoCard, desktop and mobile (`#1406`) | live per merge | same |
| Check and Improve (`/check-improve`) | PackPromoCard (`#1406`); no grading change | live per merge | same |
| Quick Practice results | promo card below the Board Pass line (`#1406`) | live per merge | same |
| Admin Students | "Practice answers (QP + taps)" column, "Tried practice (tap or QP)" card (`#1405`) | live per merge | read after a day of traffic |
| Byte guide | packs rule before Check and Improve, packs option to `/packs`, quick intents (`utm_content` quick/mcq/tap, `?quick=1`), "Here for CBQs? Start here:" (`#1405`) | live per merge | `[FU-QUICK-PARAM-SIGNUP]` |

> **2026-10-28 (daily) - #1381 - #1382 - #1384 - #1383 - #1385 - #1388 - #1390 - #1389 - #1386 - #1393 - #1387 - #1391 - #1392 - #1394 - #1395 - #1396 - #1397 - #1398 - #1401 - #1400 - #1402 (CLAUDE.md section 10, once a day).** Scope: `/pricing`, `/packs`, `/for-parents`, Home (activation, Byte), Login (in-app browsers), every grading scorecard (Board Pass line, pack line), paper and download walls, Me/Progress, Chapter Test / Full Mock intros, Practice scroll, the tutor picker footnote and the trial-ending / nudge emails. No mark, mistake type, departure rule, objective clamp or prompt rule changed in a merged PR (`#1399`, which would, is open and not merged). No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from the PR records; **[coordinator]** come from the dispatch spec. Written at trunk `93880249` (= `#1402`). The rows below ADD to the 2026-10-25 blocks; where a row there says "packs must appear here", "no pack offer on grading walls" or old pack-line copy, this block supersedes it.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Pricing (`/pricing`) | order Premium, packs, Basic; Premium hero; daily anchor; pack tiles deep-link; Basic folded; mobile sticky bar; header Search removed (`#1383`); founder badge (`#1381`); "Included" cells, no false "Unlimited" (`#1402`); Basic cells lose first-free (`#1394`); `#packs` anchor lands after in-app navigation (`#1395`, `#1396`) | live per merge; verified 320-1280 per the PR body; audit-confirmed on a trial account [coordinator] | `[FU-PACK-CREDIT-LIVE-TEST]` (credit line behind `PACK_CREDIT_LIVE = false`) |
| `/packs` | founder badge (`#1381`); sitelinks `?pack=` / `?view=sample` / `?mock=` open the pop-up (`#1382`) | live per merge | live check at phone widths |
| `/for-parents` | Board Pass price, daily anchor, Month pass, founding end date, "How to pay for your child", founder badge (`#1389`) | live per merge; prices render after mount | `[FU-PRERENDER-FORPARENTS-PRICE-AFTER-30NOV]` |
| Home (Byte / activation) | "Try one board question now (2 min)" (`#1390`); Byte "Check one answer" launches the same real question (`#1398`) | live per merge; Maths-hinted students keep the old route | read the `activation_card_click` funnel |
| Login (in-app browsers) | banner with Open in Chrome / Safari, phone and email first (`#1391`) | live per merge | measure `inapp_signin_banner_shown` and sign-ups |
| Every grading scorecard (six surfaces) | Board Pass with live price and "Not ready for the Board Pass yet?" pack line (`#1392`, `#1395`); behaviour of grading unchanged | live per merge; the line reaches all six through `ResultsScorecard` per the PR; live-verified on a trial account in the audit [coordinator] | none new |
| Paper walls (Chapter Test / Full Mock / Worksheet 402 and trial refusals) | UpgradeSheet Board Pass first, pack line second, "this week" copy (`#1388`, `#1395`) | live per merge | a live look on a Basic account |
| Download wall and MockViewGate caps | matching pack link, Board Pass first (`#1386`) | live per merge | none new |
| Me/Progress | trend needs points on 2 or more IST days; honest remainder row (`#1402`) | live per merge | `[FU-ME-TOPICS-THRESHOLD]` |
| Chapter Test / Full Mock intros | "2 questions - 8 marks" for mixed rows (`#1402`) | live per merge | none |
| Answer Checker (/check-improve) (typed preview) | line breaks kept (`#1402`); grading unchanged | live per merge | none |
| Practice (Quick Practice, Chapter Test, Full Mock, Worksheet starts) and every route push | land at the start; Back keeps place (`#1401`) | live per merge; PR says live check on desktop and phone needed | the live check |
| Tutor picker and Premium lock footnote | Board Pass price, not "Premium at Rs 599 for a month" (`#1402`) | live per merge | none |
| Emails (trial-ending, d1/d3 nudges) | real Board Pass price, founding deadline while open, packs line (`#1385`) | live per merge (server) | watch Resend counts |
| Grading backend (timing, retry cap, thinking-cap rejection) | `[grade-timing]` lines, MAX_TOKENS retry room, warm-up bypass (`#1397`); rejected cap retries the same model (`#1400`) | live per merge; no prompt, model or marking change | Railway `[grade-timing]` read; thinking-cap decision |
| Mistake typing (all six surfaces) | `#1399` OPEN, not merged | NOT moved | paid golden run + two-surface live verify |

None moved: admin, Settings, notes, Topic Hub, Tutor behaviour (apart from the footnote), Welcome.

> **2026-10-25 (daily, part 2) - #1367 - #1370 - #1372 - #1371 - #1369 - #1368 - #1373 - #1374 - #1375 - #1376 - #1377 - #1378 (CLAUDE.md section 10, once a day).** Scope: the new PDF packs surfaces (`/packs`, the PacksStrip on `/pricing`, the notes end-card, the download-limit wall line, footer links, account menus), the PDF print template (downloads), and the ask copy (tutor card, UpgradeSheet, MCQ line, trial CTA). No mark, mistake type, departure rule, objective clamp or prompt rule changed (pack-paper uploads go to the existing grader, unchanged). No scope was discovered; no surface's Scope moved to Settling. The owned-pack exemption from the download limit (`#1376`) is an owner ruling, not discovered scope. Facts marked **[git/gh]** were re-read from the GitHub REST API; **[coordinator]** come from the cofounder session handoff. Written at trunk `962a4ccc` (= `#1378`). The rows below ADD to the 2026-10-25 (daily) block; where a row there says "old copy" or "packs must appear here", this block supersedes it.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/packs` (new page) and My packs | the page, v3 redesign (four tiles, swipeable pop-up, 27 chapters, 8 mocks per subject), real sample pages, checkout, orderId (`#1371`, `#1374`, `#1375`, `#1367`, `#1372`) | live since the flags went on (about 21:10 IST); first purchase (owner test, Rs 49) succeeded and My packs shows it [coordinator]; copy says "worked solutions" (`#1378`) | `[FU-PACKS-SITELINK-QUERY]`, `[FU-PACKS-FOUNDER-LINE]`, `[FU-STEPMARK-REMAINING-1875]`; Google re-index after `#1378` |
| Pricing (`/pricing`) | PacksStrip "Prefer printed practice? PDF packs from Rs 49" (`#1371`); hidden for PAID Premium (`#1377`) | live | `[FU-PACKS-PASS-DIFFERENTIATION]` (supersedes "packs must appear here" in the earlier row) |
| Notes end-card | PacksNoteCard, Board Pass first and the pack second (`#1377`) | live | watch `pack_entry_click` |
| Download-limit wall | a pack line, with the Board Pass offer first (`#1377`); owned packs lift the weekly limit for their chapters, failing closed to "count as today" (`#1376`) | live; not live-verified on a pack owner's wall in the session handoff [coordinator] | `[FU-PACKS-LIVE-OWED]` |
| Footer and account menus | footer "PDF packs" link (PublicLegalFooter + one DesktopShell link); "My packs" in Settings and the mobile account menu only when the student owns a pack (`#1377`) | live | none |
| PDF print (worksheets, tests, mocks, keys, packs) | branded template, "For CBSE Board Exam 2027", "Asked in CBSE Board <year>", buyer name + email watermark on every page, paper code in the key box (`#1369`) | live; the watermark on a real downloaded PDF has NOT been opened by anyone yet [coordinator] | owner opens one PDF (`[FU-PACKS-LIVE-OWED]`) |
| Pack papers (grading) | codes `PK-<S>-<topic>-CT1/CT2/WS/M1..M8`, "Papers waiting for your answers" cards send uploads to the existing grader (`#1373`) | live; no live grading round trip of a pack paper recorded, so PARTIAL (section 4a) | `[FU-PACKS-LIVE-OWED]` |
| Tutor card, UpgradeSheet, scorecard MCQ line, trial CTA | the approved ask copy and trial-first CTA where the server says the student is eligible (`#1370`) | live; no live check is recorded in the session handoff | a live look on a signed-out visitor, a trial-eligible account and a Basic account |
| Legal, `llms.txt`, sitemap | pack terms and refund wording, `llms.txt` packs line, `/packs` in the sitemap (`#1368`) | live; `/packs` indexed in Google | none |


> **2026-10-25 (daily) - #1354 - #1355 - #1357 - #1356 - #1358 - #1359 - #1362 - #1364 - #1360 - #1361 - #1363 - #1366 (CLAUDE.md section 10, once a day).** Scope: the ask (trial-ended screen, countdown bar, scorecard upgrade line on all six grading surfaces), usage limits (graded sets, downloads, locked per-answer breakdown), pricing (Board Pass first, founding price date), email (trial, nudge, concierge, one a day), engagement events, and the post-deploy reload. No mark, mistake type, departure rule, objective clamp or prompt rule changed. Scope WAS discovered for the limits (new gating on five surfaces, below); this is logged in `DECISION_LOG.md` and those rows read Settling. Facts marked **[git/gh]** were re-read from the squash commits; **[coordinator]** come from the cofounder session handoff. Written at trunk `c9ca2744` (= `#1366`).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| All pages (DesktopShell + TrialBanner) | "free week is over" screen via a lazy `TrialAsk`; countdown bar from day 4 (`#1360`) | live; live-verified on a trial account, desktop 1280 [coordinator] | owner phone check on an ended-trial account |
| Scorecards, all six surfaces (Check & Improve single, Check & Improve multi-question, Worksheet, Chapter Test, Full Mock, Quick Practice) | upgrade line "You lost N marks here" opens the UpgradeSheet (`#1360`) | live; verified on Check & Improve single and Quick Practice only [coordinator], so the other four are NOT live-verified | `[FU-UPGRADE-LINE-MCQ-COPY]`, `[FU-UPGRADE-SHEET-TRIAL-TITLE]` |
| Quick Practice, Check & Improve, Worksheet, Chapter Test, Full Mock (grading access) | graded-set limits and locked per-answer breakdown; score and Mistake Intelligence summary stay visible (`#1363`) | switched ON 25 Oct (Railway `LIMITS_ENFORCE=1`, Vercel `VITE_LIMITS_ENABLED=1`); `#1366` fixed the client hooks (Quick Practice gate, download guard, LimitChip) that skipped TRIAL students: they now skip only paid Premium (`isPaidPremium`). Live-verified on Quick Practice only (trial account, desktop 1280: sets 1-4 allowed, set 5 got 409 `qp_limit` and the wall) [coordinator]; Check & Improve, worksheet, chapter test and full mock grading limits are NOT live-verified (server tests only) | a real-phone check of the wall; a Basic (post-trial) account for the detail lock; the other four surfaces live; `[FU-LIMITS-SURFACE-SPOOF]` |
| Downloads (worksheet / test papers + keys) | weekly download limit, wall and chips (`#1359`) | switched ON with the above | same |
| Pricing (`/pricing`) and Welcome | Board Pass leads; founding Rs 599 to 30 Nov then Rs 999, server-decided; Board Pass price computed (`#1356`) | live | `[FU-PRICING-RETURNTO]`; packs must appear here (PDF packs lane) |
| Tutor | Basic gets the 402 card; the approved new copy is NOT yet built | live (old copy) | `[FU-TUTOR-PREMIUM-CARD-COPY]` |
| Email (trial, nudge, concierge) | trial-ending ON cap 60/day; nudge ON cap 30/day; concierge ON; at most one email a day per student (`#1357`, `#1362`, `#1364`) | live | Resend usage; replies at support@ |
| Engagement events | `engaged_10min`, `engaged_5min` to GA4, Vercel, Meta, admin log (`#1358`, `#1361`) | live | key-event import (owner OK) |
| Post-deploy reload | one automatic reload after a deploy (`#1354`, `#1355`) | live | none |

> **2026-10-24 (daily, part 5) - #1350 - #1351 - #1352 (CLAUDE.md section 10, once a day).** Scope: the fair-use "Your limits" card (moved from Me / Progress to Settings) and how "See usage" and `/me#usage` reach it; the privacy policy, the `/pricing` page, `llms.txt`, and two student-facing disclosure texts (in-app delete, downloaded data file). No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. `#1352` merged at 25 Oct 01:23 IST, after midnight, and is kept in this 24 Oct block. Facts marked **[git/gh]** were re-read from the GitHub REST API; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the cofounder's message. `/version.json` = `ee798974dea97d655306c2f97f6c8c95916ed100` (= `#1352`, trunk) when re-read for this commit, so all three PRs are in the served website build [docs-builder-curl]; none of the three changes the server.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Settings window (phone menu and desktop shell) - new "Your limits" section | `UsageCard` (fair use) renders in Settings right after "Your pass", silent when fair use is not enforced; opened by the "See usage" button on the premium usage warning through `settingsDoor.ts`, or once by an old `/me#usage` link; focus returns to the opener or the avatar (`#1351`) | live (`/version.json` = `ee798974`); cofounder live-checked on the owner account at 320-1280 [coordinator] | none new; `[FU-MIVOICE-FLAKY]` (a CI flake seen on this PR) |
| Me / Progress (`/me`) | no longer carries the limits card; `#usage` hash cleared through the router (`#1351`) | live | none |
| Premium usage warning ("See usage") | now a button, not a link to `/me#usage` (`#1351`) | live | none |
| Privacy policy (`/legal/privacy`, prerendered mobile and desktop) | "Last updated: October 2026"; submitted answers and photos listed; new "Answers you submit" section; "Your Rights" = self-serve download / delete in Settings -> Your data; the LLM provider named only as "the AI language model (LLM) provider we use" (`#1352`) | live; the text is on www by `curl` [docs-builder-curl] | `[FU-PRIVACY-PHOTO-RETENTION]` |
| Pricing (`/pricing`, prerendered) | one line under the Premium features linking `/check-your-answer`, tap 47 px live [coordinator] (`#1352`) | live | none |
| `llms.txt` | online payment is live, prices, no auto-renew (`#1350`); one "Student data and privacy" line (`#1352`) | live; both lines on www by `curl` [docs-builder-curl] | none |
| In-app delete disclosure and the downloaded data file (third-party rows) | no longer name a provider: "AI language model (LLM) provider", "Email provider"; row ids unchanged (`#1352`) | live | none |

> **2026-10-24 (daily, part 4) - #1347 - #1348 (CLAUDE.md section 10, once a day).** Scope: the sample-answer card on Check & Improve (`/check-improve`) and how Start-here behaves around it. No grading, scoring, mistake typing or recording changed (the card animates fixed data; no grader or AI call). No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from the GitHub REST API; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the cofounder's message. `/version.json` = `8f8b0a5a7a29990cfcac7d90ff7cb2a777f07128` (= `#1348`, trunk) when re-read for this commit, so `#1347` and `#1348` are in the served website build [docs-builder-curl]; `#1347` also adds six activity names to the server allowlist (Railway deploys with the merge [coordinator]; its version was not read).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Check & Improve (`/check-improve`) - sample-answer card (`CiDemoCard`, lazy `ciDemoChunk`; page `DesktopCheckImprovePage.tsx`) | for a visitor whose first page this visit is `/check-improve` or whose landing has `utm_campaign=yt_students`, with no answer checked yet: pick one of three real board questions -> a labelled sample answer is marked step by step -> the result with the real `MarksLostLines` block -> "Check my own answer" (fills the question, focuses the answer, grades nothing) or "Mark another question"; six samples, Kalam self-hosted; six `ci_demo_*` activity names; tab key `lazytopper.ciDemoClosed` (`#1347`) | live (`/version.json` = `8f8b0a5a`); cofounder live-checked signed out at 320-1280 [coordinator] | owner live check: new sign-up from the ad URL on a phone; iPhone keyboard; `[FU-CIDEMO-SIGNEDIN-LIVE]`, `[FU-CIDEMO-IOS-KEYBOARD]`, `[FU-CIDEMO-MEASURE]`, `[FU-CIDEMO-SUMMARY-HALF-STEP]` |
| Start-here on Check & Improve (new students; the guide arm's full-screen Byte) | after the sample card closes in a tab, Start-here renders with `focus={false}`: no full-screen Byte for that tab; where the card never showed, unchanged (`#1348`) | live (`/version.json` = `8f8b0a5a`) [docs-builder-curl] | `[FU-CIDEMO-AUTOCLOSE-TEST]`, `[FU-CIDEMO-CSS-HYGIENE-TEST]`, `[FU-CIDEMO-CLOSED-TAB-SCOPE]` |
| Guide moments M4 (answer step) and M9 (shared link) on Check & Improve | stand down while the sample card shows, so a visitor sees one Byte at most (`#1347`, review S2) [coordinator] | live | none beyond the owner phone check |

> **2026-10-24 (daily, part 3) - #1345 (CLAUDE.md section 10, once a day).** Scope: the paywall / trial-end "help us improve" feedback card. No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from the GitHub REST API; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the cofounder's message. `/version.json` = `01376a2c1ec00cb8780cf3c884459d4cbcb74adb` (= `#1345`, trunk) when re-read for this commit (it read `f897f020` right after the merge), so `#1345` is in the served website build.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| "Help us improve" card (`ImproveFeedbackPrompt`, shown when the upgrade window is closed without going to plans and at trial end; the upgrade sheet / modal themselves untouched) | 250 ms slide-up (none under reduced motion); silent Ziggy when the mascot budget grants a companion slot, else the plain card; compact layout under 400 px wide or 700 px tall (320x568: 683 / 542 -> 451 / 451 [coordinator]); copy and rules unchanged (`#1345`) | live (merged 16:33 IST; `/version.json` = `01376a2c`) [docs-builder-curl] | owner live check on a real phone; `[FU-NUDGE-HOST-ZIGGY-TEST]`, `[FU-NUDGE-STALE-COMMENT]`, `[FU-VIEWPORT-FIT-COVER]`, `[FU-NUDGE-LANDSCAPE]` |

> **2026-10-24 (daily, part 2) - #1337 - #1343 (CLAUDE.md section 10, once a day).** Scope: Quick Practice / Important Questions "Show steps"; the avatar menu and a new Settings window (phone and desktop); the sign-in landing for new accounts and Byte's first option on Home; the Quick Practice tutor opener and its return to the same set; 44 px taps; the mascot session budget, new emotions and the Breathe card before tests; the "Was this useful?" card on the scorecard of all six grading surfaces. No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. FEEDBACK-NUDGE-1 (owner ruling 24 Oct 16:00 IST: the card stays at the bottom and gets a slide-up + Ziggy) is in flight and will move the same row again. Facts marked **[git/gh]** were re-read from the GitHub REST API; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the cofounder's afternoon handoff note. All rows are live on www at `/version.json` = `f897f020` when re-read for this commit (it read `3c86696a` right after `#1342` merged) [docs-builder-curl]; `#1342` is the one change here that touches the server (21 activity names; Railway deploys with the merge [coordinator]; its version was not read).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Show steps (Quick Practice card `PracticeQuestionCard`, Important Questions `HighlyProbableQuestions`) | generic "Examiner notes" and "Exam tip" / "Marking note" boxes removed (owner ruling 24 Oct); tutor link shows a real "→" (`#1337`) | live; checked 320-1280 [coordinator] | none |
| Settings / account menu (avatar menu on phone `MobileAccountMenu` and desktop `DesktopShell`; new `SettingsModal`; Me page) | avatar menu = Me / Progress, Settings, Log out + legal row, identical on phone and desktop; one Settings window: Your pass, Sign-in methods, Mascots, Your data; Me shows only progress; lazy-loaded with a safe fallback (`#1339`); menu items 44 px (`#1343`) | live; checked 320-1280 [coordinator] | owner live check: Settings -> Delete my account shows its confirm step (do not delete) |
| Sign-in landing (`Login.tsx`) + Byte's For-you order on Home | NEW account whose target is Home or Me lands on Home; a real task target still wins; returning students go back to where they signed in (incl. Me); Home's first option is "Check one answer", Practice hub order unchanged; one-shot `lazytopper.checkOneHandover` so Check & Improve shows no second Byte (`#1338`) | live; checked 320-1280 [coordinator] | owner live check: fresh phone sign-up; `[FU-CI-AUTOFOCUS-CI-BOX]`, `[FU-HANDOVER-STALE-KEY]` |
| Tutor opener / return (Quick Practice "Ask the tutor about this concept" -> `/tutor/...?q=<id>` and back) | opens on that question with an honest right / wrong / unanswered opener; back (arrow and browser) restores the same set, picks, open steps, saved typed working, scroll; owner-tagged snapshot (`#1340`); the link is a 44 px tap (`#1343`) | live; checked on desktop + 360 [coordinator] | none beyond the PR body's live note |
| Guide moments, mascot budget, Breathe (Byte / Ziggy on scorecards, Home pointers, Start-here, filters, companion; Chapter Test / Full Mock entry) | session budget of 3 unprompted appearances (refused -> plain text); `byte_marking`, `byte_sorry`, `ziggy_aha` (saved C&I results only), `ziggy_examday` (official date only), Byte moon, Diwali props 5-10 Nov IST; skippable Breathe card before Chapter Test / Full Mock (Start never moves, not on resume); H1-H4 copy sweep (`#1341`) | live; display only; Chapter Test entry checked 320-1280 [coordinator] | `[FU-BREATHE-FONT-SCALE]`; the budget exemptions are in DECISION_LOG, this day |
| Results scorecard - "Was this useful?" card (all six surfaces, `ResultsScorecard` slot `data-lt-feedback-slot`) | Ziggy asks after the first graded result, then at most once per 7 days per device and once per session; Yes / Too easy / Too hard / Not really, each to a real next step; in flow below the scorecard buttons under 1440 px, bottom-right panel from 1440 px; MOMENTS-3 budget (plain card when spent or another mascot is shown); harder / easier from the set's real difficulty; private "Tell us more" note at `practiceInsights/{uid}/feedbackNotes` (`#1342`) | live (merged 16:09 IST; `/version.json` = `f897f020`) [docs-builder-curl] | owner live check (first Quick Practice set on a new account); `[FU-FEEDBACK-NOTES-READER]`, `[FU-CI-ONE-FEEDBACK-BATCH]`; FEEDBACK-NUDGE-1 in flight |

> **2026-10-24 (daily) - #1321 - #1335 (CLAUDE.md section 10, once a day).** Scope: the unified Mistake Intelligence card (Home, phone Home, desktop sidebar) and Me / Practice hub MI figures; fresh sets on Quick Practice, Chapter Test, Full Mock and Worksheet; Chapter Test / Full Mock reload, resume and the daily paper gate; the Quick Practice Finish gate and Ziggy nudges; the scorecard character slot and copy; served-answer content (marking-scheme residue); two grading changes (`#1323`, reading an objective pick, marks through the unchanged clamp; `#1331`, a right MCQ with flawed working keeps its type as a 0-mark habit, marks untouched). No scope was discovered; no surface's Scope moved to Settling. **No surface moved** for `#1335` (types only). Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message. All rows are live on www at `/version.json` = `2cd690f0` [docs-builder-curl]; Railway's server version was not read.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Quick Practice (`PracticePage`) | Finish gate for subjective questions, Ziggy save + wrong-tap nudges, no grading after the final scorecard, Byte looks forward (`#1328`); a new set every time - served-history rotation, Build new set and concept links never repeat (`#1330`) | live | `[FU-OWNER-LIVE-1024-CHECKS]` (1), (2) |
| Chapter Test | reload restores the same paper and answers, "Resume your test" (`#1332`); resume screen shows the saved paper (`#1334`); never-served first, seeded draw (`#1327`) | live | `[FU-OWNER-LIVE-1024-CHECKS]` (2), (3); `[FU-CT-REFUSAL-NOTICE-STYLE]` |
| Full Mock | never-served first per section x chapter, seeded draw (`#1327`); daily gate does not count a resume of the in-progress mock (`#1334`) | live | `[FU-OWNER-LIVE-1024-CHECKS]` (2), (3); `[FU-FM-RESUME-MATCH]` |
| Daily paper gate (`MockViewGate`, non-premium) | counts only NEW papers; every new-paper action claims the view; refusal line names the saved test or tomorrow (`#1334`) | live | `[FU-OWNER-LIVE-1024-CHECKS]` (3) |
| Worksheet | never-served first per topic x section, seeded shuffle (`#1327`) | live | `[FU-OWNER-LIVE-1024-CHECKS]` (2) |
| MI card - Home (desktop), phone Home, desktop sidebar | ONE card over one selector of Me's figures; scope switch; seven tiles add up; "Biggest chance to gain" (`#1326`); concept gaps from the card's own account (`#1333`) | live; owner-verified 23 Oct: Both 192, Maths 107.5 = Me, Science 84.5 = Me, phone no sideways scroll at 390 **[coordinator]** | `[FU-ME-HOME-MARKS-WORDING]`; habits deliberately absent from the card (`#1331`) |
| Me / Practice hub MI figures | easy marks + chapter gap type from `marksLostByType` (`#1321`); hub line by marks, costliest type (`#1324`) | live; read side only | `[FU-ME-HOME-MARKS-WORDING]` |
| Results scorecard (all six surfaces) | 1 s duet fallback, bottom-anchored slot, true copy, 44 px targets, M11 suppressed beside Byte's objective line (`#1322`); amber habit chip "1/1 · <type> — mark kept, fix the habit", neutral working note on a full-mark answer (`#1331`) | see header for live state | `[FU-SCORECARD-WRONG-MCQ-WORDING]`, `[FU-OWNER-LIVE-1024-CHECKS]` (4) |
| Grading - objective pick reading (C&I single, C&I multi, Worksheet, Quick Practice partly; Chapter Test / Full Mock N/A) | letter + closing bracket + exact option text read as a pick (`#1323`) | live on www; server change, Railway version not read | `[FU-MCQ-OPTION-TEXT-LINE]`, `[FU-MCQ-CONTRADICTORY-LINE-MODEL-VERDICT]`, `[FU-OWNER-LIVE-1024-CHECKS]` (4) |
| Grading - right objective answer with flawed working (C&I single, C&I multi, Worksheet, Quick Practice; Chapter Test / Full Mock N/A) | type kept as a 0-mark habit; `objective` carried on every adapter; MI habit entry, never a weak area (`#1331`) | server + client; Railway version not read | `[FU-HABIT-OPTIONS-DETECT]`, `[FU-OWNER-LIVE-1024-CHECKS]` (4) |
| Question bank (served answers) | 145 rows cleaned of marking-scheme residue, 28 withheld; permanent guard (`#1325`) | live | source-paper recovery of the withheld rows (NEXT_ACTION) |

> **2026-10-23 (daily) - #1300 - #1320 (CLAUDE.md section 10, once a day).** Scope: the mascot guide on every student's account, every scorecard, entry pages and filters; a shareable scorecard; concept practice selection; question-bank content (restored PYQ rows); the Important Questions pages; one grading change (`#1320`, the mistake TYPE on an objective question with working; marks untouched). No scope was discovered; no surface's Scope moved to Settling. **No surface moved** for `#1319` (CI only), `#1316` (a read-time field no consumer shows yet) or `#1314` beyond removing dead, unrendered client panels. Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing; **[coordinator]** come from the coordinator's dispatch message.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Grading - objective mistake type (C&I single, C&I multi, Worksheet, Quick Practice; Chapter Test / Full Mock N/A) | an MCQ with real working keeps its mistake type; bare pick stays untyped; one MCQ = one mistake; marks unchanged (`#1320`) | live (`/version.json` = `a2974c99`) [docs-builder-curl]; server change, Railway version not read | `[FU-OWNER-LIVE-MCQ-WORKING-CATEGORY]`, `[FU-MCQ-TYPE-2-RIGHT-MCQ-FLAWED-WORKING]`, `[FU-MCQ-PHOTO-STRICT-PROMPT]`, `[FU-SCORECARD-WRONG-MCQ-WORDING]`, `[FU-WS-QP-OBJECTIVE-STORE]` |
| Results scorecard (all six surfaces, one `ResultsScorecard`) | Byte & Ziggy slot from the result's own MI (`#1305`); "Share result" image with MI + mascots (`#1304`) | live; display only [git/gh] | `[FU-OWNER-LIVE-SCORECARD-PHONE]`, `[FU-GUIDE-SCORE-WEAKMODE-UNREAD]`, `[FU-GUIDE-SCORE-REOPENED-FALLBACK]`; GUIDE-SCORE-2 `#1322` open |
| Guide (Start-here / moments) for every student, signed in and out | A/B ended, guide for all; arm not reported (`#1301`); companion poses, duet scenes, scene guard (`#1306`) | live | `[FU-COMPANION-BREATHE-MOUNT]`, `[FU-MOMENTS-3-EMOTIONS]` |
| Limit panel, Worksheet builder, Chapter Test chooser / page, Full Mock page, `/exam-trends` | Byte page helpers (`#1307`); helper never covers the primary action at 360x640 / 1366x768 (`#1317`) | live; display only | `[FU-GUIDE-PAGES-SCOREGUIDESTAGE]` |
| Quick Practice filters + concept entries (Tutor "Practise this", HPQ "More like this", Topic Hub cards) | concept tiers from the whole chapter pool (`#1308`, `#1310`, `#1313`, `#1315`); Byte explains filters, Ziggy on empty, HOTS = Bloom Analysing / Evaluating / Creating at Medium / Hard, preset fallback (`#1302`) | live; selection only | `[FU-QP-BACK-AFTER-REFRESH]`, `[FU-QP-TIMEOUT-UNCAUGHT]`, `[FU-QP-CHAPTER-ECHO-LABEL-RETAG]`, `[FU-FRESH-SET-NOT-MET]` |
| Question bank (served PYQ rows) | 54 + 17 Maths and 15 Science rows from official papers (`#1300`, `#1303`); 13 Maths + 66 Science class-A rows repaired (`#1309`, `#1312`) | live | `[FU-PYQ-RESTORE-A-REFILES-PENDING]`, `[FU-SERVED-DUPLICATE-GROUPS]`, `[FU-PYQ-SECTION-ZERO-RECOVERY]`; BANK-RESIDUE-1 `#1325` open |
| Important Questions (`/highly-probable/10/Maths`, `/Science`) | H1 / title / description "for 2027 Boards" + one honest prediction-model line; `llms.txt` (`#1311`) | live | none new |
| `POST /api/more-like-this` | retired, 410 (`#1314`) | server; Railway version not read | none |

> **2026-10-22 (daily) - #1285 - #1298 (CLAUDE.md section 10, once a day).** Scope: Quick Practice filters and the More-like-this source; paywall lock points; a parents' result page; guide moments and Hide mascots; Byte's first-screen options; admin AI cost. No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. **No surface moved** for `#1285`, `#1287`, `#1293` (CI / Railway build only), `#1291` (server top-ups, dark, no client UI) or `#1296` (owner email, dark by default; no student surface). Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing (markup only, nothing viewed in a browser); **[coordinator]** come from the coordinator's dispatch message.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Quick Practice (`PracticePage`: Practice hub, Topic Hub "Practise", scorecard fresh set, Weak Area / concept sets, HPQ "More like this") | MLT serves verified bank questions only; short set -> honest note + Chapter Test / another chapter (`#1295`); narrow filters draw from the whole chapter, real set size, filters-empty state (`#1297`); Proof / Derivation, Others without Exemplar, HOTS any difficulty, chips grey only on a real zero (`#1298`) | live (`/version.json` = `6fe85765`) [docs-builder-curl]; question source / selection only, no grading change [git/gh] | `[FU-FILTER-DEEPLINK-ZERO-PRESET]`, `[FU-RN-PROOF-SIGNEDIN-LOADING]`, `[FU-QP-CONCEPT-HINTS-REORDER-ONLY]`, `[FU-MLT-ENDPOINT-RETIRE]`, `[FU-QP-TEMPLATED-FALLBACK]`, `[FU-PRACTICESETGEN-SOURCEOVERRIDE]` |
| Worksheet, Chapter Test, Full Mock selection | none - measured, no filter bug **[coordinator]** | unchanged | none |
| Paywall lock points (`RequirePremium`, `UpgradeModal`, `UpgradeSheet`, `FairUseLimitPanel`, `/pricing`) | Pay / Share QR code / Forward link to parents; "Ask" removed (`#1286`) | code live; shows only with `VITE_PAYMENTS_ENABLED` (+ `VITE_PARENT_PAY_ENABLED` for QR / Forward, set 22 Oct **[coordinator]**); the payments flag was not re-read here | live payment + share-sheet check (Android, iPhone) |
| Parents' result page (`/u/report#r=<token>`) + "Share with parents" on a saved C&I scorecard | new page + one link line in the share text (`#1294`) | live | `[FU-PARENT-LINKS-AUTO-DELETE]`, `[FU-RETIRE-SHARE-CJS]` |
| Guide moments (C&I answer / wait / unread / dropped connection, Quick Practice first MCQ, signed-out free check, NCERT solutions, `/for-parents` M11b) + Hide mascots + `/me` "Mascots" switch | MOMENTS-1 (`#1289`) | live; display only on C&I + Quick Practice [git/gh] | `[FU-MOMENTS-M7-AFTER-1286]`, `[FU-MOMENTS-MUTE-CLOCK-TESTS]`, `[FU-MOMENTS-RETAKE-ACTIONS]`, `[FU-MOMENTS-M11-QP-WRITTEN]`, `[FU-MOMENTS-HIDDEN-STILL-REPORTS-ARM]`; GUIDE-ALL-1 etc. in flight |
| Byte's first screen (Start-here guide) | `important` intent for HPQ landings (`#1288`); Chapter Test + Today's worksheet options (`#1292`) | live | live checks in the PR bodies |
| Admin Students (`/admin/students`, student detail) | "AI cost (30 days, INR)" column, per-day cost table, AI spend summary on request (`#1290`) | live | `[FU-AI-SPEND-LOGGING-FULL]`, `[FU-PLATFORM-SPEND-DASHBOARD]` |

> **2026-10-20 (daily, part 2) - #1277 - #1283 (CLAUDE.md section 10, once a day).** Scope: the mascot guide (Byte / Ziggy / Mummy) on Start-here, the first scorecard, the desktop MI sidebar card, public notes / topic-hub pages and `/for-parents`; an admin preview switch; a price link and back links for the parents page. No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing (markup only, nothing viewed in a browser); **[coordinator]** come from the coordinator's dispatch message.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Start-here on Home / Practice / Check & Improve (new students) | guide arm (50/50 by uid hash): Byte replaces the Start-here card at its 4 mounts; intent-ordered options; "5 quick questions" opens the existing ready state + picker; corner chip; control arm byte-identical (`#1277`) | live (`/version.json` = `1c8e9d70`) [docs-builder-curl]; live-checked by the cofounder [coordinator] | A/B re-read after a week; `[FU-GUIDE1-DEPLOY-GAP]`, `[FU-GUIDE-EVENTS-NOT-SERVER]` |
| Results scorecard - first graded result (all six surfaces, the 9 `askFirstFeedback` mounts) | Ziggy reacts above the score, guide arm only, first result only, once per device (`#1277`); under an admin preview, on every live graded scorecard (`#1279`) | live; no mark touched [git/gh] | none beyond the A/B read |
| Desktop sidebar Mistake Intel card | MI moments: Ziggy / Byte re-voice the card's own printed facts, guide arm only; control byte-identical (`#1280`) | live | `[FU-MIVOICE-CARELESS-FOLDS-CALCULATION]`, `[FU-GUIDE-STORAGE-KEYS]` |
| Admin Students (`/admin/students`, student detail) | "Guide preview (this browser)" Off / Show Byte / Show control (`#1279`); "Guide test group: Byte/control" label (`#1277`) | live | `[FU-ADMIN-READONLY-ROLE]` |
| Public notes (`/notes/*`) and topic hub (`/topic-hub/:topicName`) | Byte peeks in from the bottom-left (device-arm A/B, once per tab per page type, <= 3 real routes) (`#1281`) | live | `[FU-GUIDE-PUBLIC-ARM-NOT-SENT]` |
| `/for-parents` | Mummy's 4-beat journey after the hero (`#1282`); "See the price" link in the hero + closing, no rupee figure; every in-app link carries `from=for_parents` (`#1283`) | live; prerendered page re-captured in both PRs [git/gh] | Bing re-submit after `#1283` |
| Destinations of `/for-parents` links (`/pricing`, `/check-your-answer`, `/practice-hub`, `/highly-probable`, `/cbse/class-10`, `/legal/:slug`, `/exam-trends`, `/contact`, `/check-improve`) | "← Back to parents page" (`ParentReturnLink`) when the flag is in the URL or stored for the tab (`#1283`) | live | `[FU-PARENTS-DOUBLE-BACKLINK]`, `[FU-PARENT-FLAG-TAB-LIFETIME]` |

> **2026-10-20 (daily) - #1273, #1275, #1274 (CLAUDE.md section 10, once a day).** Scope: notes layout on phones, MobileShell phone padding, a first-result question on the scorecard of all six grading surfaces, analytics events, Admin Students source labels. No grading, scoring, mistake typing or recording changed. No scope was discovered; no surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing (markup only, nothing viewed in a browser); **[coordinator]** come from the coordinator's dispatch message.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Notes pages (`/notes/*`, 26 chapters) | grid tracks `minmax(0, 1fr)`; formula values scroll in their own box with an edge shadow; tab row 2x2 at <= 560 px; note padding 14 -> 12, page 16 -> 0 at <= 480 px; trig table 196 -> 278 px at 360 px; desktop unchanged (`#1275`) | live; `minmax(0, 1fr)` on www `/notes/trigonometry` [docs-builder-curl] | owner Android Chrome check; re-request indexing (Google, Bing) |
| Signed-in mobile pages inside `MobileShell` | main side padding 20 -> 12 px at <= 480 px (`#1275`) | live (`482c0ddb`); not viewed | `[FU-MOBILE-SHELL-OTHER-PAGES]` (pages outside the shell) |
| Results scorecard - all six surfaces (C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice) | "Was this useful?" Yes / Not really / Too hard, on the FIRST graded result on the device only; 9 opted-in live mounts; never on re-opens or in the tutor overlay; exempt from the 24 h gap; never blocks paywall / trial prompts (`#1274`) | merged [git/gh]; not the served build at writing (`/version.json` = `482c0ddb`) [docs-builder-curl] | Railway deploy; owner fresh-account phone check |
| Grade persist seam - all six surfaces | `first_graded { surface }` once per account per device (Meta `FirstGraded`; signed-out free check excluded) (`#1273`) | live (`482c0ddb` contains `c31b1be4`); events not checked | Vercel / GA4 check; `[FU-MEASURE-GA4-KEYEVENT]`, `[FU-QP-FIRSTGRADED-ABANDON]`, `[FU-FIRSTGRADED-TWO-DEFINITIONS]` |
| Every page (analytics) | `engaged_visit { trigger, path }` once per page load, not `/admin`, not Meta (`#1273`) | live; events not checked | `[FU-ENGAGED-ADMIN-TIMER]` |
| Admin Students (Source column, student detail) | Meta `site_source_name` an / fb / ig / msg / th -> "Meta ad (<placement>)" (`#1273`); labels for the 5 first-result feedback activities (`#1274`) | merged [git/gh] | owner sees an answer in a student's detail after the Railway deploy |

> **2026-10-19 (daily) - #1265 - #1270 (CLAUDE.md section 10, now once a day).** Scope: parent page, pricing copy, Check & Improve entry chrome, Start here launch, checkout recovery, analytics marker, CI. No grading, scoring, mistake typing or recording changed. No surface's Scope moved to Settling. Facts marked **[git/gh]** were re-read from trunk; **[docs-builder-curl]** were fetched from www while writing (markup only, nothing viewed in a browser).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/for-parents` | "Check one answer free" (hero + footer) -> `/check-improve?from=for_parents&utm_source=for_parents`; "See pricing" -> `/pricing`; fifth tile "A tutor for doubts, explained step by step" (no link); still no sign-up CTA (`#1268`) | live; markup present on www [docs-builder-curl] | owner phone check; `[FU-C6-TUTOR-WORD]` |
| `/pricing` + sign-in OfferStrip | "First 200 students." removed; badge "Founding member offer" (`#1268`) | live; no "First 200" on www [docs-builder-curl] | `[FU-PRICING-FOUNDING-COHORT]` (manual close only) |
| Check & Improve (`/check-improve`) | "Back to parents page" link when `from=for_parents`, inside the shell, never in the tutor overlay (`#1268`) | merged; tests [git/gh]; not live-viewed | owner phone check |
| Start here (inline card, focused surface, C&I "or practise 5" branch) | READY state: one tap per subject launches 5 questions; picker behind "Change chapter or question type" (`#1267`) | merged [git/gh]; not live-viewed | owner check; `[FU-PRACTICEPAGE-STARTHERE-WRITTEN-FLAKE]` |
| Checkout (PassCheckout) / payments | after a signed success: "Checking your payment…" + polling, never "failed"; Pay held while unconfirmed; return-to-tab refresh; server `POST /api/pay/status` reconcile (`#1266`, `#1270`) | merged [git/gh]; no live payment by this writer | owner real-payment live-verify |
| Parent pay panel | "still confirming" copy (en + hi), Pay held, no polling (`#1270`) | merged; parent pay not switched on [coordinator] | `[FU-PAY-STATUS-PARENT-ORDERS]` |
| Share card (`og-image.png`) / `/og-image.svg` | 10,000+ practice questions; svg with invented rating deleted (`#1269`) | live; svg 404 [docs-builder-curl] | - |
| GA4 (owner's browsing) | `/admin` full load marks `lt.internalTraffic`, hits tagged internal (`#1269`) | merged | `[FU-GA4-INTERNAL-MARKER-LIMITS]` |
| CI | job timeouts, diff-scoped push boot, evidence-reader buffer (`#1265`) | merged | `[FU-CI-CLOCK-LEGS-INVESTIGATE]`, CI-COST-3 (`#1271` open) |

> **2026-10-19 - HIDE8-FIG8-1 #1261 + #1262, LOGO-1 #1263 (CLAUDE.md section 10).** Scope: bank content (solution figures on 6 PYQ rows; 3 rows withheld; step-mark labels on 5 rows) and brand chrome (logo on every surface). No grading, scoring, mistake typing or recording changed. No surface's Scope moved to Settling. Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merges (the coordinator's message, 19 Oct); **[builder-reported]** facts come from the PR bodies and import-based guards (`solutionFigureCrops.pins.test.tsx`, `hide8WrongChapter.test.ts`, `brandMark.guard.test.ts`); **[reviewer]** facts come from the independent reviews as relayed; **[docs-builder-curl]** facts were fetched from www while writing.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Solutions (worked answer view, Science + Maths 2026 PYQ) | 7 official scheme drawings on CHEMRXN-021, METAL-008, LIGHT-009, HERED-008, HERED-010, CG-003 (`#1261`) | live; crop WebP 200 [cofounder-verified] | `[FU-CROP-REGISTRY-NO-BBOX]` |
| Chapter Test / Quick Practice / Worksheet / Full Mock (Chemical Reactions; Electricity) | CHEMRXN-001, -004, ELEC-010 withheld; 518 -> 516, 392 -> 391 (`#1262`) | live [cofounder-verified]; pools pinned [builder-reported] | `[FU-HIDE8-REFILE-3]` |
| Every bank surface (5 rows: ELEC-011, ELEC-012, MAG-002, MAG-003, CTRL-007) | step marks as the official schemes print them (`#1262`) | live [cofounder-verified] | `[FU-HIDE8-MAG002-OR-B]` |
| Favicon / apple-touch icon (every page, 404) | fingerprint PNG set + ico (`#1263`) | live; 200 `image/png` [docs-builder-curl] | - |
| Desktop sidebar, global navbar, mobile home top bar, login | fingerprint tile (`#1263`) | merged; review PASS incl. 390 / 360 px [reviewer]; not viewed on www by this writer | `[FU-LOGO-LOGIN-GLOW]` |
| Mobile headers with no mark (`/pricing`, `/ncert-*`, `/practice-hub`, `/check-improve`, `/exam-trends`, `/notes/*`) | none: no brand mark before or after (`#1263`) | unchanged | `[FU-LOGO-MOBILE-NOMARK]` (owner ruling) |
| Worksheet / graded worksheet / Check & Improve graded PDFs | fingerprint in the masthead (`#1263`) | merged; NOT live-checked | `[FU-LOGO-PDF-LIVECHECK]` |
| Share card / parent weekly report | none: green dot kept (`#1263`) | unchanged | `[FU-LOGO-SHARECARD]` |
| `/og-image.svg` (old vector share card, still served) | LT tile -> fingerprint only (`#1263`) | live file still carries "★ 4.8 from 2,340+ reviews" | `[FU-OGSVG-FAKE-REVIEWS]` (owner ruling) |
| Prerendered crawler bodies | brand element re-captured, 98 html + `lastmod.json` (`#1263`) | merged [git/gh] | - |

> **2026-10-19 - REFILE-PYQ2026-1 #1259 (CLAUDE.md section 10).** Scope: bank content only - 5 Science 2026 PYQ rows change chapter and 41 rows get text restored from the official CBSE 2026 papers; `PYQ-S-2026-METAL-007` is served again under Control & Coordination. No grading, scoring, mistake typing, recording or page code changed. No surface's Scope moved to Settling. Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 19 Oct); facts marked **[builder-reported]** come from `refilePyq2026.test.ts` (import-based, 23 tests) and the builder report; facts marked **[reviewer]** come from the independent review (PASS, no MUST-FIX) as relayed in the coordinator's message.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Chapter Test / Quick Practice (Control & Coordination) | METAL-007 joins the pool, both OR answers from the 31/4/1 scheme (`#1259`) | live; served bundle shows `topicKey` "control-and-coordination" [cofounder-verified]; pool membership pinned [builder-reported] | - |
| Chapter Test / Quick Practice (Metals and Non-metals) | CHEMRXN-016, -021 join (Extraction of Metals); METAL-007 stays out (`#1259`) | live; CHEMRXN-016 `topicKey` "metals-and-non-metals" on www [cofounder-verified]; served 512 -> 514 [builder-reported] | `[FU-REFILE-PYQ2026-NITS]` (CHEMRXN-021) |
| Chapter Test / Quick Practice (Acids, Bases and Salts; Chemical Reactions) | CHEMRXN-012, -018 move to Acids (549 -> 551); Chemical Reactions 522 -> 518 (`#1259`) | live [builder-reported] | `[FU-REFILE-PYQ2026-BLOCKED-R]` (CHEMRXN-001, -004 still under Chemical Reactions) |
| Worksheet / Full Mock (Science) | the same rows follow their new chapter in every topic, union and section pool; 41 rows read verbatim from the official paper (`#1259`) | live [builder-reported] | `[FU-REFILE-PYQ2026-K-OR-STEP-LABELS]` |
| Topic hub (Metals and Non-metals), prerendered | practise spine refreshed from CI artifact `prerendered-1259` (`#1259`) | merged [git/gh]; NOT live-checked | - |
| Every bank surface (Science 2026 PYQ rows) | census of all 190 rows; chapter keyword guard now in CI (`#1259`) | 3 rows still misfiled and served by owner ruling; misfiled W rows still withheld | `[FU-REFILE-PYQ2026-BLOCKED-R]`, `[FU-REFILE-PYQ2026-MISFILED-WITHHELD]` |
| Check & Improve "Try a board question" | none: 2026 PYQ rows are not offered (now pinned positively) | unchanged [builder-reported] | - |
| Important Questions (HPQ) | none: not a bank consumer | unchanged | - |

> **2026-10-19 - WITHHOLD-METAL-007 #1257 (CLAUDE.md section 10).** Scope: bank content only - one Science 2026 PYQ row (`PYQ-S-2026-METAL-007`, a Control & Coordination question filed under Metals and Non-metals) is withheld from every serving pool. No grading, scoring, mistake typing, recording or page code changed. No surface's Scope moved to Settling. Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 19 Oct); facts marked **[builder-reported]** come from `withholdMetal007.test.ts` (import-based, 13 tests); facts marked **[reviewer]** come from the independent review `C:\Users\Chetan\OneDrive\Desktop\diff\review-pr1257-2026-10-19.md` (mutation M2: row re-served).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Chapter Test (Metals) | row leaves the draw pool (`#1257`) | live; RED under M2 [reviewer]; withheld in the deployed metals chunk [cofounder-verified] | REFILE-PYQ2026-1 re-serves it under Control & Coordination |
| Worksheet / Full Mock (Science) | row leaves every topic, union and section pool (`#1257`) | live; RED under M2 [reviewer] | REFILE-PYQ2026-1 |
| Quick Practice / Practice (Metals) | row leaves the engine and `generatePracticeSet` (`#1257`) | live; `generatePracticeSet` "General" RED under M2, seeded-builder sample stays green [reviewer] | `[FU-WITHHOLD-METAL-007-PRACTICE-SAMPLE-WEAK]` |
| Check & Improve "Try a board question" | none: the row was never offerable (OR choice, "Draw", mark bleed) | unchanged [reviewer] | `[FU-WITHHOLD-METAL-007-BOARDTRY-VACUOUS]` |
| Important Questions (HPQ) | none: separate curated dataset, not a bank consumer | unchanged [reviewer] | `[FU-WITHHOLD-METAL-007-HPQ-NOT-A-BANK-CONSUMER]` |
| Every bank surface (Science 2026 PYQ rows) | none | about 29 other rows misfiled / garbled, the cofounder's reading, unverified | `[FU-PYQ2026-MISFILED-GARBLED]` (REFILE-PYQ2026-1) |

> **2026-10-18 - PERF-3 #1255 (CLAUDE.md section 10).** Scope: how every surface loads Firestore (performance / persistence plumbing). No grading, scoring, mistake typing or recording changed; no page content changed. No surface's Scope moved to Settling. Facts marked **[cofounder-verified]** were checked by the cofounder on www after the merge (the coordinator's message, 18 Oct); facts marked **[builder-reported]** come from the PERF-3 builder's own runs (report `C:\Users\Chetan\OneDrive\Desktop\diff\report-perf3-2026-10-18.md`, PR #1255 body); facts marked **[git/gh]** were re-read with `git` / `gh` while writing this entry.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Public / signed-out pages (`/`, `/check-your-answer`, notes, solutions, browse) | entry chunk no longer carries Firestore (`#1255`) | live; entry 247,598 B gz, 0 Firestore markers; PSI `/` 84 [cofounder-verified] | `[FU-PERF-THIRD-PARTY-TAGS]`, `[FU-PERF3-LAZY-AUTH]` (PERF-4) |
| Me / Progress / Mistake Intelligence | reads through the lazy facade (`#1255`) | live; owner account loads MI + progress, 0 console errors [cofounder-verified] | none |
| Check & Improve (single + multi-question) | persistence through the facade (`#1255`) | live; 65 papers listed [cofounder-verified]; grading round trip NOT live-checked | owner 2-surface grading round trip |
| Worksheet / Chapter Test / Full Mock / Quick Practice | persistence through the facade (`#1255`) | live; NOT live-checked | owner 2-surface grading round trip; offline outbox flush |
| Pricing / Premium state | Premium read through the facade (`#1255`) | live; "Premium is already active until 15 November 2026" [cofounder-verified] | PERF-4 owns `/pricing` perf (PSI not re-measured here) |
| Sign-up / trial | trial-pin write through the facade (`#1255`) | live; NOT live-checked | owner sign-up + trial write; `[FU-PERF3-AUTH-IDLE-PREFETCH]` |
| Firestore chunk load failure | `?retry=<n>` retry; WebKit one more plain import (`#1255`) | live; tests only | owner blocked-chunk retry test |
| Build / CI | entry-chunk guard at the end of `build` (budget in CI only); single-loader vitest guard (`#1255`) | live; trunk Quality Gate success (run 39152107134) | `[FU-VERIFY-BUILD-WRONG-ENTRY]`, `[FU-CBSE-MIRROR-TEST-NEEDS-BASH]` |

> **2026-10-18 - #1236 to #1242 (CLAUDE.md section 10, one docs PR for the 18 Oct merges).** Scope: question bank provenance, solutions pages, Check & Improve picker, Home, Me / Progress, scorecard, pricing, admin, contact, CI. No grading, scoring, mistake typing or recording changed. No surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Question bank | 121 Maths + 81 Science PYQ rows regain board year; 100 + 98 rows step-marked (`#1236` `#1248`); 28 rows text-cleaned incl. ENV-029 (`#1250`); served 10580 unchanged | live | `[FU-PYQ-HALF-MARK-SPLIT]`, `[FU-OE-COMPOSTING-WORDING]`, `[FU-PYQ-M-2024-TRIG-001-DEGREE]`, `[FU-PYQ-S-CHEMRXN-009]` |
| Solutions pages (public) | 20 Maths NCERT / Exemplar pages (`#1244`); CBSE board-pattern section, Triangles aligned (`#1251`) | live; NOT live-checked | `[FU-SOLUTIONS3-PRB-HOLD]` (`#1252`) |
| Check & Improve | "Try a board question" accepts Section D 5-mark rows; skips figure / graph / table rows (`#1237`); scorecard "Show my parents where I lose marks" (`#1241`) | live; NOT live-checked | none |
| Home | trial-ending banner days 5-7 (`#1242`); trial-end feedback card (`#1238`); "Share with parents" (`#1241`) | live; NOT live-checked | `[FU-PARENT-REPORT-CHECKBOX]` |
| Paywall (UpgradeSheet / UpgradeModal) | feedback card + 5-minute call offer on dismiss (`#1238`) | live; NOT live-checked | none |
| Me / Progress | "Share with parents" report card (`#1241`) | live; NOT live-checked | `[FU-PARENT-REPORT-CHECKBOX]` |
| Pricing | "Ask your parents to pay" + parent pay page (`#1240`) | merged, switched OFF | `[FU-PARENT-PAY-ENABLE]` |
| Trial email (server) | `trialEndingEmail.cjs` hourly job + unsubscribe (`#1242`) | merged, OFF (dry run when enabled) | `[FU-TRIAL-EMAIL-ENABLE]` |
| Admin | "Extend Premium (free)" on the student panel (`#1249`); feedback answers line (`#1238`) | live; NOT live-checked | none |
| Contact | `/contact` self-canonical, sitemap, prerender, footer link (`#1239`) | live; sitemap checked 18 Oct | none (`[FU-CONTACT-INDEX]` closed) |
| CI | vitest timeout fix, CodeQL removed (`#1243`); draft lane-overlap (`#1246`); light post-merge path, 5 shards, nightly real-date (`#1247`) | live | `[FU-ISTMIDNIGHT]`, `[FU-CI-COST-NITS]` |

> **2026-10-17 - #1211 to #1235 (CLAUDE.md section 10, one docs PR for the 17 Oct merges).** Scope: Quick Practice, Check & Improve onboarding, Home, Topic Hub, scorecards (share / PDF), Chapter Test / Full Mock persistence, contact, notes content, and bank content. No grading, scoring, mistake typing or recording changed. No surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Check & Improve | Start-here "Check one answer", mobile Sign up, "Try a board question", How it works collapsed on phones (`#1224`) | live; NOT live-checked | `[FU-ACT2-NEW-ACCOUNT-LIVE]`, `[FU-ACT2-INLINE-CARD-SESSION]`, `[FU-ACT2-MATHS-BOARD-POOL]`, `[FU-ACT2-AUTO-READ]`, `[FU-ACT2-PICKER-CHUNK-FIGURES]` |
| Login / new account | new account with no explicit target lands on `/check-improve` (`#1224`) | live; NOT live-checked | `[FU-ACT2-NEW-ACCOUNT-LIVE]` |
| Quick Practice | upload-later copy, later panel, reopen tap note (`#1211`); 1-question exact set (`#1212`); graded PDF (`#1213`); partial exact set not topped up (`#1220`); Practice hub mobile Sign up (`#1224`) | live; NOT live-checked | `[FU-EXACT-SET-ZERO-RESOLVED-EMPTY]` |
| Results scorecard (all surfaces) | "Share my score" PNG (`#1216`) | live; NOT live-checked | `[FU-SHARE-CARD-INTER-FONT]` |
| Home | papers-waiting strip + bell, Jump straight in removed (`#1217`); MI note wording (`#1211` `#1220`) | live; NOT live-checked | `[FU-MOBILE-MI-REAL-DATA]` |
| Chapter Test / Full Mock | downloaded paper kept, Section A picker, reminders (`#1218`) | live; NOT live-checked | `[FU-AWAIT-TWO-DEVICE-RACE]`, `[FU-AWAIT-FOLLOWUPS]` |
| Topic Hub | Worksheet button live (`#1214`) | live; NOT live-checked | none |
| Contact / browse pages | WhatsApp FAB, `/contact`, legal contact line (`#1215`) | live; NOT live-checked | `[FU-CONTACT-INDEX]` |
| Notes | formulae / shortcuts / tricks for 26 chapters (`#1221`); KaTeX notation in mindmaps + chemistry prose (`#1226`) | live; NOT live-checked | `[FU-NOTES-FIG-ALT-LATEX]`, `[FU-NOTES-CARBON-XRIGHTARROW-SLASH]`, `[FU-NOTE-NOTATION-GUARD-SKIPPED-FIELDS]`, `[FU-NOTES-PROSE-FORMULAS-NONCHEM]`, `[FU-NOTES-TRICKS-AUTHORED-TAG]` |
| Question bank | 8 Light rows withheld (`#1222`); 20 text-cleaned (`#1223`); 82 Maths + 27 Science rows re-served, 36 repaired (`#1225` `#1227`-`#1231`); 3 Triangles answers by AA (`#1234`); 3 CBSE 2024 Maths stems restored (`#1235`); 15 NCERT Our Environment rows (`#1233`); served 10461 -> 10580 | live; `#1234` / `#1235` signed-out pages checked (coordinator) | `[FU-LTG-LIGHT-278-OWNER-ACK]`, `[FU-AUTHENTIC-TIER-PREDICTED-ROWS]`, `[FU-TRI-AA-NITS]`, `[FU-REWRITE-4-NITS]`, `[FU-OE-NCERT-NITS]`, the bank text-clean FUs |
| Admin | "tests taken" excludes downloaded-only papers (`#1218`) | live | none |

> **2026-10-17 - #1198 to #1209 (CLAUDE.md section 10, one docs PR for the 15-17 Oct merges).** Scope: tutor, onboarding, Mistake Intelligence display, Quick Practice, Worksheet PDF, notes heads, and one grader check (`#1207`, `verify.cjs` only, no prompt change). No surface's Scope moved to Settling.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Tutor | honesty rules a-i, chapter brief, safety nets, Continue, diagram panel, chapter picker, typed errors, permanent action buttons, signed-out sign-up prompt (`#1199` `#1203` `#1205`) | live; live-checked (round trips, offers, Real Numbers correction) | `[FU-TUTOR-HINDI-ATTRIBUTION]`, `[FU-INTENT-PASTED-WORKING]`, `[FU-CI-FREECHECK-TUTOR]` |
| Start-here card | 44px chips, shown-once (`#1198`); written Science question, segmented toggle (`#1200`) | live; NOT live-checked on a new account | owner new account |
| Check & Improve answer box | type-first tab for new students (`#1200`); whole paper switches to Upload (`#1202`) | live | `#1200` new-account check |
| Home + sidebar MI | Me's numbers, 30 days (`#1201`); untyped-marks wording (`#1208`) | live; live-checked | `[FU-HOME-MI-NOTE-NO-LOSS]`, `[FU-MOBILE-MI-REAL-DATA]` |
| Me / Progress | concept Practise opens the exact set (`#1204`); "no reason recorded" wording (`#1208`) | live; live-checked | `[FU-WEAK-AREA-URL-IDS]` |
| Quick Practice | "My weak areas" live behind Me's gate (`#1201`); scorecard untyped note (`#1208`); Upload later + strip + later panel (`#1209`) | live; later grade NOT live-run (unit tests) | `[FU-QP-UPLOAD-LATER-PRETAP-COPY]`, `[FU-QP-LATER-PANEL-SHOW-STEPS]`, `[FU-QP-REOPEN-TAP-NOTE]`, `[FU-WEAK-AREAS-TOO-FEW-TEXT]` |
| Worksheet | answer-key PDF layout, focus, fill, AI cap, tilt (`#1179`); tutor return (`#1199`) | live; PDF checked | none |
| Grader (all six surfaces, shared post-model check) | typed lines never a false equality; value-equivalent final answers (`#1207`) | live; 96/404 typed answer 3/3 | `[FU-GRADER-TYPED-NITS]` |
| Practice hub CBQ card | copy now true (`#1208`) | live; checked | none |
| Notes heads | `<chapter> Class 10 Notes + NCERT PDF (<code>)` (`#1206`) | live | watch Search Console CTR on `jemh` / `jesc` queries |
| Admin | Actions chips in plain words (`#1198`); tutor usage (`#1199`) | live | `[FU-ADMIN-ANALYTICS-EXCLUSION]` |

> **2026-10-16 - FOLLOWUPS-1 (CLAUDE.md section 10 for `#1196`).** Scope: Start-here wording/CSS, scorecard lock copy, checkout analytics fields, tutor hop on two more scorecards, one additive recorded field. **No grading behaviour, marks, mistake typing or record shape changed.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Start-here card | kicker "Your first 2 minutes"; CSS prefix `lt-sh` to `lt-shc` (`#1196`) | live (`0d16869c`); bundle scan passed | owner 390 px overlay check on a fresh zero-graded account |
| Quick Practice scorecard + reopen | `pickedOption` stored in `perQuestion` (additive); "Your answer" on live and reopened scorecards; tutor opener `You chose "<pick>".` (`#1196`) | live (`0d16869c`); live-checked at 390 px | none |
| Chapter Test, Full Mock | "Ask the tutor why I lost this mark" and tutor Back to the same scorecard via `openStored` (`#1196`) | live (`0d16869c`); NOT live-verified, covered by tests | check on the first AI-graded paper |
| Worksheet | not changed: no URL reopen-from-record path | unchanged | `[FU-WORKSHEET-TUTOR-RETURN]` |
| Scorecard lock (`RequirePremium`) | expired PAID pass distinguished via `status.passEnd` (`#1196`) | live; NOT live-verified | needs a real paid pass |
| Checkout analytics | `purchase` `transaction_id` = Razorpay `paymentId`, `value` = server order amount when present; additive optional `BuyOutcome` fields (`#1196`) | live; NOT live-verified | first real payment in GA4 + Meta; admin feed labels check |

> **2026-10-16 — TRACK-2 / START-HERE-1 / QP-SCORECARD-2 (§10 for `#1192` `#1193` `#1194`).** Scope: analytics events, the Start-here card and focused first-run overlay, scorecard changes and past sessions. **No grading behaviour changed** (all six surfaces untouched).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| analytics (GA4 / Vercel / Meta / first-party feed) | checkout + onboarding events; /admin silent (`#1192`) | 🟢 live (`9ad6630c`) | owner GA4 Realtime check; first real payment |
| Home (desktop + mobile), `/practice-hub`, `/check-improve` | "Start here · 2 minutes" card for zero-graded signed-in accounts (`#1193`); picker fixes + focused first-run overlay on Home / Practice Hub, C&I only when idle (`#1194`) | 🟢 live (`3252c70a`, `34b88520`); production live-check passed at 1280 px | owner 390 px phone check (fresh zero-graded account) |
| Quick Practice scorecard / Practice Hub | wrong-MCQ rows + tutor button (`#1193`); full what-next menu, "Your past sessions" + read-only reopen, tutor back to the saved scorecard (`#1194`) | 🟢 live (`34b88520`) | `[FU-QP-REOPEN-PICK]`, `[FU-LT-SH-CLASS-CLASH]`, `[FU-SCORECARD-TUTOR-REST]` for CT / FM / Worksheet |
| Check & Improve scorecard, Tutor | "Ask the tutor why I lost this mark" (`#1193`); tutor back via the existing `openReopen` (`#1194`) | 🟢 live (`34b88520`) | tutor honesty and richer brief: Session 2 Part 3 |

> **2026-10-15 — PRICING-LIGHT-1 (controller, §10 for `#1190`).** Scope: one public surface, `/pricing`, plus its prerendered capture. No grading behaviour, bank row or student data changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/pricing` (+ `__desktop/pricing` prerender) | light theme, Basic and Premium columns, compare table, two pass tiles, payments-ON prerender (`#1190`) | 🟢 live (`566b3379`) | owner §4 live-verify; `[FU-LOCK-LIST-LIMITED-PRACTICE]`; `[PASS-STATUS-1]` |

# LazyTopper — SURFACE TRACKER (the road to soft launch)

> **2026-10-14 — SOLUTIONS-1 / LEGAL-ENTITY-1 (G, §10 for `#1186` `#1187`).** Scope: two new public pages and the company name on the legal pages and public footer. No grading behaviour, bank row or student data changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/ncert-solutions/triangles`, `/ncert-exemplar/triangles` (NEW public pages, desktop shell + mobile self-chrome) | attempt-first solutions, 13 + 16 rows (`#1186`) | 🟢 live (`3cdbed4b`) | owner phone check; `[FU-SOLUTIONS-UNKNOWN-CHAPTER-404]` |
| `/ncert-class-10` | a "Solutions" link on the Triangles row (`#1186`) | 🟢 live | — |
| `/legal/*` + public footer (`/`, `/pricing`, …) | "operated by" line, Terms paragraph + October 2026, © P&CGOLDDUST_TECH PRIVATE LIMITED (`#1187`) | 🟢 live (`294e472a`) | owner §4 check; `[FU-ORG-LEGALNAME]` |

> **2026-10-14 — NCERT-BOOKS-1 / 1b / NCERT-ENTRY-1 (G, §10 for `#1171` `#1182` `#1184`).** Scope: one new public surface (`/ncert-class-10`) and two new entry points to it. No grading behaviour, bank row or student data changed.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/ncert-class-10` (NEW public page, desktop shell + mobile self-chrome) | the 27 NCERT Class 10 chapters read on site, with notes / formulae / practice / check links and a credit line (`#1171`); shell, tablist, back link, in-page pdf.js reader (`#1182`) | 🟢 live (`1afc7020`) | owner Android "Read the chapter" check; 5 D258 follow-ups |
| Desktop rail | "NCERT Books" item: a real link; a plain click opens the subject → chapter picker (`#1182`) | 🟢 live | `[FU-NCERT-PICKER-FOCUS-TRAP]` |
| Exam Trends + every notes page | an "NCERT" / "Read NCERT Chapter N on LazyTopper" link into the reader (`#1184`) | 🟢 live (`2da27ae4`) | owner tap check on a phone |

> **2026-10-14 — UPLOAD-SHRINK-1 / PYTHAGORAS-HUB-1/-2 (C1b, §10 for `#1126` `#1174` `#1178`).** Scope: the Triangles hub lost three OUT topics (owner ruling 1; area theorem; Angle Bisector Theorem, D245). No grading behaviour changed for any upload ≤ 7 MiB (byte-identical file); above 7 MiB the only reachable change is "refused" → "graded", on every surface whose picker is `PageTray`.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| PDF upload on Check & Improve (single + multi), Worksheet, Chapter Test, Full Mock, Quick Practice (all `PageTray`) | a scanned PDF > 7 MiB is shrunk on the device (`#1126`); ≤ 7 MiB unchanged; typed PDFs unchanged | 🟢 live (merged `cdfb6fea`) | owner live-verify: a > 7 MB scanned PDF on 2 surfaces + the two controls (NEXT_ACTION); §4a PARTIAL until then |
| Check & Improve (single + multi), Worksheet, Chapter Test, Full Mock, Quick Practice (grading result) + the graded PDFs | a consequential mark loss is attributed to its origin's mistake type instead of "reason not recorded"; the `↳` glyph is an inline-SVG arrow (`#1175`) | 🟢 live (`31f9f426`) | owner re-check on two surfaces; §4a PARTIAL until then |
| Triangles topic hub | Pythagoras / converse, area-of-similar-triangles and Angle Bisector items removed (`#1174` `#1178`) | 🟢 live | owner glance; `[FU-TRIANGLES-ORPHANS]` |

> **2026-10-14 — BANK-STEPS-1 REPAIR / GARBLE-1 PAUSE + REWRITE / MATH-RENDER (A2, §10 for `#1142`–`#1146` `#1149` `#1150` `#1152` `#1153` `#1155` `#1156` `#1162` `#1164`).** Scope did not change and no grading behaviour changed. Two things moved: the bank CONTENT drawn by Worksheet, Chapter Test, Full Mock and Quick Practice (rows restored, rows withheld), and the DISPLAY of maths in question text and in grader feedback on all six grading surfaces (C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice). The BANK-STEPS-1 block below lists the FIND-2 pause `#1135` as 🟡 not merged; it merged at `8742eb45` (10-13 21:51:58Z), before this window.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Chapter Test, Worksheet, Full Mock, Quick Practice (draw) | 19 Maths + 53 Science rows served again with steps for their own stem (`#1144` `#1145`); 5 + 19 + 2 wrong / garbled `SCQ-S-*` rows withheld (`#1146` `#1149` `#1153`); 5 PYQ-2024 rows rewritten and served again (`#1156` `#1164`) | 🟢 live | an owner / human draw on a structured surface + one more (`#1153` `#1156` `#1164` recorded PARTIAL) |
| Solution reveal of already-served rows | 19 NO-ANSWER curated rows carry a model answer (`#1142` `#1143`) | 🟢 live | open one id on a structured surface and read the reveal |
| Question / solution text (every surface that uses `MathText`) | shorthand and word subscripts render as maths; genotype notation left as written (`#1150` `#1162`); non-string safe (`#1155`) | 🟢 live | `#1150` owner checks; `[FU-MATHTEXT-LOWERCASE-BASE-SUBSCRIPT]` |
| Grader feedback on all six grading surfaces + both graded PDFs | verdict, lostDetail, teacherNote, summary, examiner notes, exam tip through `MathText` (`#1152`) | 🟢 live | D236 §3: owner eye-check PASSED; `[FU-PDF-ARROW-GLYPH]` (B2, D242) |
| Garble FIND-2 pause | 35 ids withheld (`#1135`, `8742eb45`) | 🟢 live | REWRITE from the official CBSE ZIPs (D239) |

> **2026-10-14 — FU-SAVE-SYNC-QUOTA (C2, §10 for `#1168`).** No surface moved and Scope did not change. PERSISTENCE of a graded result on all six grading surfaces (through the single writer `services/sessionRecords.ts`) is more robust: the outbox is capped and a result that cannot be queued tells the student (`keep-open` / `device-only-manual` lines) and keeps `beforeunload` armed; no grading behaviour changed. Owed: the owner's signed-in round-trip (≥ 2 surfaces).

> **2026-10-14 — NOTES-FORMULA-3a (C2, §10 for `#1160` `#1161`) and PERF-3a.** One surface moved: the NOTES pages (26 chapters). Scope did not change. The six grading surfaces (C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice) were not touched. With no shortcuts in any spec yet the visible change is only the section anchors, the print fix and the (empty) schema.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Notes pages | optional shortcuts/id/heading/tip schema; "Formulae & Tricks" tab when tricks exist; stable anchors that open the tab and scroll; second-tab Formulae copy hidden in print (`#1160`) | 🟢 live | 3b content (E); a phone glance when content lands |

> **2026-10-14 — NOTES-FORMULA-1/2 + SAVE-SYNC-1 (C2, §10 for `#1148` `#1151` `#1154`).** Scope did not change. **One cross-cutting thing moved: PERSISTENCE of a graded result on all six grading surfaces** (Check & Improve single, Check & Improve multi, Worksheet, Chapter Test, Full Mock, Quick Practice) through the single writer `services/sessionRecords.ts` (`#1151`): outbox, retry, re-send on next load / `online`, a status line mounted once by `AuthProvider`; no grading, marks or prompt change. The notes surface moved too (`#1148`: the Formulae card in two places; `#1154`: chemistry as chemistry on 7 Science chapters).

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| All six grading surfaces (persistence only) | a result is queued in a per-uid outbox before the cloud write, retried, re-sent on next load / `online`, never over a newer cloud copy; "Saving…" / "Saved ✓" / "Saved on this device…" (`#1151`) | 🟢 live | the owner's signed-in round-trip, ≥ 2 surfaces: offline grade → device-only line → online → saved → history on a second device; offline grade + close tab + reopen |
| Notes pages (26 chapters) | the Formulae card after The Big Idea and atop "Formulae & Mindmap" (`#1148`) | 🟢 live | a phone glance; the print duplicate (`[FU-NOTES-FORMULA-PRINT-DUPLICATE]`) |
| Notes pages (7 Science chapters) | formula cards as TeX with state symbols (`#1154`) | 🟢 live | `[FU-NOTES-FORMULA-3-PLAIN-CHEMISTRY]` (the fields outside the strips) |

> **2026-10-14 — PERF-1 PR-3 + PERF-2 (C2, §10 for `#1139` `#1140` `#1141`).** No surface moved and Scope did not change. Presentation only: the Practice Hub cards and the Check & Improve link text colour (`#1139`), the home brand images and the wordmark's height (`#1140`), and where the QR library loads from (`#1141`). The six grading surfaces (C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice) were not touched. Owed: the owner's wordmark glance and one desktop QR draw.

> **2026-10-14 — BANK-STEPS-1 + GARBLE-1 (A, §10 for `#1116` `#1123` `#1125` `#1130` `#1136`, with B's `#1131`).** Content only; no surface's code or Scope changed. **Scope WAS discovered:** a second bank-defect class, PDF-extraction garble (a stem unreadable or unsolvable as printed), found after a student saw it live in a Chapter Test. It is logged in DECISION_LOG (D152/D154/D169) and tracked here; the six grading surfaces are untouched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Chapter Test, Worksheet, Full Mock, Quick Practice (draw) | 333 step-mismatched rows and 3 garbled-stem rows withheld (`#1116` `#1123` `#1125` `#1130`); one withhold reaches all four; 2 rows restored (`#1131`) | 🟢 live | a live draw of the restored EL-AR05/HEY-D04 on one structured surface |
| Check & Improve (single and multi) | the same withholds (a withheld id is not drawn as a question to check); no grading code changed | 🟢 live | — |
| Bank guards | `bankGarble.guard.test.ts` + a SINGLE-STEP ratchet pinned at 55 (`#1136`) | 🟢 live (tests) | `[FU-GARBLE-GUARD-COVERAGE]` |
| Garble FIND-2 pause | 31 ids + 4 entangled (`#1135`) | 🟡 not merged | merge slot after B's `#1133` |
| Worked-step quality | 55 single-step rows served; 2 clean-stem rows with a flattened step | 🟡 partial | `[FU-SINGLE-STEP-REPAIR]`, `[FU-GARBLE-STEP-TEXT]` |

> **2026-10-13 — WS-DRAW-1 (C2, §10 for `#1134`).** One surface moved: the WORKSHEET draw (and one new selector option). Scope did not change. The other grading surfaces were not touched: C&I single, C&I multi, Chapter Test, Full Mock, Quick Practice. Worksheet GRADING is untouched.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Worksheet: Board exam mix | shaped by section (25 → 13/3/4/3/2), ≤ 30% AI-pack rows, ≥ 50% competency-based, no repeats (`#1134`) | 🟢 live | owner signed-in MI run, phone glance |
| Worksheet: Quick drill, High-marks focus | same section ratios, AI cap, no repeats; no CBQ target (`#1134`) | 🟢 live | — |
| Worksheet: "CBQ mix" (new type) | every row competency-based across the section shape; honest short sheet, never padded (`#1134`) | 🟢 live | phone glance |
| Worksheet: MI personalisation | the section boost tilts the shaped sheet; un-shaped boosted sheets keep the original skewed draw (`#1134`) | 🟡 partial | signed-in live run; `[FU-WSDRAW-FREE-MODE-AI-CAP]`, `[FU-WSDRAW-FULLSUBJECT-TILT]` |

> **2026-10-13 — PERF-1 (C2, §10 for `#1128` + `#1129`).** Display and styling only; no surface's Scope changed. The grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Notes pages (`/notes/*`, Topic Hub notes modal) | formulas precomputed, no KaTeX JS; figures sized + lazy; enlarge-figure name; faint ink 4.5:1 (`#1128`, `#1129`) | 🟢 live | www Lighthouse; owner phone glance; TBT target → PERF-2 |
| `/cbse/class-10`, `/check-your-answer`, `/for-parents` | testimonial thumbnail is a responsive `<picture>` (`#1128`); CBSE / cya muted ink and green raised (`#1129`, not `/for-parents`) | 🟢 live | `[FU-FORPARENTS-CONTRAST]` |
| Important Questions (`/highly-probable/*`) | labelled chapter select, button names (`#1128`); amber chips, pill, Check button, chip ink, Back button readable (`#1129`) | 🟢 live | owner glance at the Back button |
| Practice Hub (`/practice-hub`) | solid green buttons and the four mode chips ≥ 4.5:1 (`#1129`) | 🟡 partial | `[FU-PERF1-CONTRAST-RESIDUAL]` (ModeCard CTA/hint text, Check & Improve link) |
| Navbar Search / Log in (light theme) | `--text-muted` darkened inside `.navbar` only (`#1129`) | 🟢 live | — |
| Shared return bar (`ux-return-bar`) | chip ink and active chip raised; default Back button unchanged (`#1129`) | 🟢 live | — |
| Bottom-nav "Practice" label, Home contrast | not changed (protected files) | 🔴 open | PERF-2 |


> **2026-10-13 — PARENTS-1 (C2, §10 for `#1121`).** One new public surface; no surface's Scope changed. The grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/for-parents` | new public page: H1, WhatsApp share, video, tiles, FAQ (`#1121`) | 🟢 live | owner phone checks; growth: re-point `yt_parents` ads |
| Home (`Welcome.tsx`) | one "Are you a parent?" line after the guide link (`#1121`) | 🟢 live | — |
| Public legal footer | "For parents" link before the social row (`#1121`) | 🟢 live | — |
| Admin Source column | "Parent share" is now reachable from a real link (SOURCE-2 label, `#1121` link) | 🟢 live | owner: sign up via the shared link |
| Layout shift on `/for-parents` | route CSS inlined + video box reserved; 1440 px CLS 0.388 → 0.002 (`#1121`) | 🟢 live | — |
| Signed-out free check promise on the page | server path on; end-to-end not completed by a controller | 🟡 partial | `[FU-FREE-CHECK-LIVE-E2E]` |

> **2026-10-13 — UPLOAD-READ-1 (C1, §10 for PR-A `00badaab`, `#1120`, `#1122`).** No surface's Scope changed and no new scope was discovered. The Check & Improve upload ceiling changed (3.5 MB client / 5 MB server → 7 MB on every file route), but grading behaviour did not: the six grading surfaces (C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice) keep their marks, prompts, mistake types, departure handling and objective clamp. No surface cell was flipped.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Check & Improve, question detection (single / multi upload) | output cap 16384, salvage with "We read the first n questions", streamed with a 50 s deadline (PR-A, `#1120`) | 🟢 live | — |
| Upload ceiling: C&I single/multi, Worksheet, Chapter Test, Full Mock, Quick Practice (collect mode) | 7 MB raw PDF, 10 MiB body cap, client total-body budget message (`#1122`) | 🟢 live | live-verify of a 6 to 7 MB ANSWER PDF on C&I and on a worksheet |
| Files over 10 MiB (or scans too big to send) | refused with the size message; no path to accept them | 🟡 partial | `[FU-UPLOAD-OVER-10MIB-EDGE]`; UPLOAD-SHRINK-1 PR-1 |
| Draft `#1086` (TOPUP-1) | conflicts with `#1122` in `fairUse.cjs`; lane-overlap waived once (D141) | 🟡 partial | `[FU-1086-REBASE-AFTER-1122]` |

> **2026-10-13 — ORG-SAMEAS-1 (C2, §10 for `#1112`).** No surface's Scope changed and no new scope was discovered. Head and footer markup only; the grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Shell Organization JSON-LD (every page) | `@id`, `alternateName`, `description`, `email`, `contactPoint`, `sameAs` ×5, square `logo`; WebSite `publisher` (`#1112`) | 🟢 live | growth: Rich Results Test, request indexing |
| Public legal footer (Home, `/check-your-answer`, `/pricing`) | YouTube · Instagram · Facebook · WhatsApp row, `rel="me noopener"` (`#1112`) | 🟢 live | owner phone look |
| `/logo-square.png` | new 1200×1200 PNG served from `public/` (`#1112`) | 🟢 live | — |
| `/notes/*` second ld+json block | its `provider` Organization still has no `@id` | 🟡 partial | `[FU-NOTES-PROVIDER-ORG-ID]` |
| `/start` social hub | not built | ⚪ not started | `[FU-SOCIAL-START-HUB]` |

> **2026-10-13 — SOURCE-2 (C2, §10 for `#1109` and `#1110`).** No surface's Scope changed and no new scope was discovered. Admin display only; the grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Admin, Students, Source column | paid / organic / untagged / parent-share labels from `utm_medium` (`#1109`) | 🟢 live | owner sign-up check |
| Historic rows captured with no `utm_medium` | now read "(untagged)" instead of "ad" (`#1109`) | 🟡 partial | `[FU-SOURCE-HISTORIC-UNTAGGED]` |
| `llmSurfaces.guard` (NCERT link) | literal dots; negative case (`#1110`) | 🟢 merged | — |

> **2026-10-13 — VIDEO-EMBED-1 (C1, §10 for `#1111`).** No surface's Scope changed and no new scope was discovered. Marketing pages + one analytics name; the grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/check-your-answer` | "See it on a real answer sheet": click-to-play testimonial + transcript + `VideoObject` (`#1111`) | 🟢 live | owner phone check; Rich Results Test; Lighthouse LCP/CLS no worse |
| `/cbse/class-10` | "How a Class 10 student checks his answers" below the sample papers (`#1111`) | 🟢 live | owner phone check; Rich Results Test |
| Student activity log (admin Students page) | new event "Played the testimonial video" (`testimonial_play`) | 🟡 partial | a first event seen in a real student's log (allowlist is live, not exercised signed-in) |
| `/for-parents` (PARENTS-1) | not started; will reuse `TestimonialVideo` | ⚪ not started | spec after this merge |

> **2026-10-13 — SOFT404-1 (C2, §10 for `#1105`).** No surface's Scope changed and no new scope was discovered. Hosting / routing only; the grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Any address the router does not declare | HTTP 404 + "Page not found" page (`public/404.html`, `noindex`) instead of the shell with 200 (`#1105`) | 🟢 live | growth: Search Console "Soft 404" Validate fix |
| Every routed path and every sitemap URL | unchanged (200); rules generated from `App.tsx` (`#1105`) | 🟢 live | — |
| Unknown static asset paths | still 404; body is now the HTML page, never JavaScript (`#1105`, D122 §5) | 🟢 live | — |
| Case variants of a static segment (`/PRICING`) | now 404 by ruling (D122 §1) | 🟢 live | — |
| In-app links to unrouted paths (`/dashboard`, `/trends/10/Maths`) | still bounce home client-side; a hard reload now shows the 404 page | 🟡 partial | `[FU-DEAD-INAPP-LINKS-SOFT404]` |
| Dynamic routes with a bad param | still 200 | 🟡 partial | `[FU-DYNAMIC-ROUTE-BAD-PARAM-200]` |

> **2026-10-12 — SEO-LLM-1 (C1, §10 for `#1106`).** No surface's Scope changed and no new scope was discovered. Wording / head only; the grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/llms.txt` | "Important Questions" wording; sample papers line; URL set unchanged (`#1106`) | 🟢 live | — |
| Shell link previews (`index.html` og / twitter description) | "important questions" (`#1106`) | 🟢 live | owner WhatsApp check |
| `/notes/<slug>` x26 | official NCERT chapter PDF link on the page; file code in the meta description (`#1106`) | 🟢 live | — |
| `/practice-hub` meta description | still "...predicted-question mocks." | 🟡 partial | `[FU-PRACTICEHUB-DESC-PREDICTED]` |

> **2026-10-12 — IMPQ-RENAME-1 (C2, §10 for `#1102`).** No surface's Scope changed and no new scope was discovered. The surfaces moved are below (wording only). The grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/highly-probable/<grade>/<subject>` | top bar, h1, eyebrow, honesty line and filter line read "Important Questions" (`#1102`); route unchanged | 🟢 live | — |
| Practice hub + desktop Practice page | card "Important Questions", chips *Chapter-wise · Board-pattern*, CTA "Open important questions", lede (`#1102`) | 🟢 live | owner phone check |
| Exam Trends | button, menu item and chip say Important Qs (`#1102`) | 🟢 live | — |
| Scorecard floor label / chip | "Important Questions" / "Important Qs" (`#1102`) | 🟢 live | — |
| Topic Hub, command palette, Practice empty state, desktop Home sub | renamed (`#1102`); palette aliases kept | 🟢 live | — |
| `/pricing` + Terms | Premium line "important-question sets"; Terms "important questions"; Basic mock row "— written answers not checked" (`#1102`, D117) | 🟢 live | — |
| Mobile `MobileSelfChrome` titles (`App.tsx`) | "Important Questions" (two lines, owner grant) | 🟢 live | owner phone check |
| `/practice-hub` meta, `index.html` descriptions, `llms.txt` | still say predicted / high-probability | 🟡 partial | `[FU-PRACTICEHUB-DESC-PREDICTED]` |

> **2026-10-12 — ACTIVATION-1 (C2, §10 for `#1097`) and `#1100`.** No surface's Scope changed and no new scope was discovered. The surfaces moved are below. The grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/login` + `/sign-up` door (email) | the verify wall is gone; the verification email is sent once and the student goes to `nextPath` (`#1097`) | 🟢 live | owner phone check |
| `EmailVerifyReminder` strip (Check & Improve, Practice) | new: unverified email accounts only, dismissible per session, Resend link (`#1097`) | 🟢 live | owner phone check |
| Check & Improve (signed-out → signed-in) | the in-progress question + answer (text, photos) restored once, un-submitted (`#1097`) | 🟢 live | owner phone check |
| Mobile header Log in (`App.tsx:934`) | carries `?redirect=<current page>` (`#1097`); self-chromed routes have none | 🟢 live / 🟡 partial | `[FU-MOBILE-SELFCHROME-NO-SIGNED-OUT-LOGIN]` |
| Quick Practice / CBQ practice analytics | `practice_graded` once per graded set; admin label "Graded a practice set" (`#1097`) | 🟢 live | — |
| `/pricing` + every Premium lock (Basic card) | mock row reads "Open or download 3 chapter tests or mocks a day (1 when signed out) — answers not checked" (`#1100`) | 🟢 live | "written answers" tail in `#1102` |

> **2026-10-12 — SEO-PAGES-1 (C1, §10 for `#1095` + `#1098`).** No surface's Scope changed and no new scope was discovered. The surfaces moved are below. The grading surfaces were not touched: C&I single, C&I multi, Worksheet, Chapter Test, Full Mock, Quick Practice.

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| `/cbse/class-10` (public SEO page) | 2026-27 SQP/MS links + the Basic MS row; honest pill in the prerender; +3 circulars and the date 12 Oct 2026; Practise-it links (`#1095`). Maths CFPQ + Science item bank + the older-sets note (`#1098`) | 🟢 live | owner 390 px check |
| `/highly-probable/10/{Maths,Science}` (heads only) | `<title>` and description say "Important Questions" (`#1095`, `#1098`); canonicals unchanged | 🟢 live | — |
| `/pricing` | Basic card: the one free signed-out answer check, linking `/check-improve`; waits for auth (`#1095`, `#1098`) | 🟢 live | owner call `[FU-PRICING-PRERENDER-FREECHECK-FLASH]` |


> **2026-10-11 — DAY CLOSE (C2, docs lane D100): surfaces moved by the day's PRs (table of PRs in `CURRENT_STATE.md`). The cells below are NOT re-flipped one by one in the large per-surface sections further down; THIS block is the authority for the surfaces it names until a later docs lane merges it in. No surface changed Scope to Settling today; no new scope was discovered.**

| surface | what moved (PR) | state | owed |
|---|---|---|---|
| Me / Progress | concept rows on Exam Trends names, per-concept mistakes, "won back" (`#1065`); a "Last 30 days" bar (`#1037`, dark until the value is set) | 🟢 live | owner phone: Concepts show board names; won back on a DIFFERENT question of a lost concept (re-answering the SAME question clears the mistake but does not win its concept back — spec rule) |
| Tutor | brief names at most 3 weakest concepts that have a Me row, no % (`#1065`); five panel figures retired (`#1079`); trial allowances + Premium cap stops (`#1046`) | 🟢 live; metering 🔴 DARK | owner: Tutor on a weak chapter names at most 3 concepts; Tutor panel "Atmospheric refraction" shows NCERT Fig 10.9, "Scattering of light" shows the honest gap; live-verify of metering when the switch is flipped (Tutor + More-like-this + Read question) |
| Weak Area Practice / Learning Path | same list and order as Me; honest empty state; "Practise {chapter}" (`#1085`) | 🟢 live | owner: same list as Me on a second device or after clearing site data; Learning Path never blank. `#1076` (merged) restores "starting with {concept}" only when the first served question belongs to that concept (pinned on the real page path, D96) |
| Quick Practice, Chapter Test, Full Mock, Worksheets, HPQ (figure rule) | rule widened, allow-listed, bound (`#1073`, `#1071`, `#1074`); 21 rows restored (`#1066`); a served-row-needs-a-figure guard on every surface | 🟢 live | owner: APQ-M-CIRC-012 figure in the app; the 16 withheld rows absent |
| Worksheets (print) | question figure in the questions PDF; solution figure in the answer key and graded sheet (`#1070`); pending upload (`#1062`) | 🟢 live | owner: one real PDF download in the signed-in app |
| Notes pages | board-question options + figure (`#1072`); official figures replace four SVGs (`#1075`); closed source ledger (`#1082`); 26 pages linked (`#1055`) | 🟢 live | owner screenshots; the doubled caption `[FU-NOTES-CAPTION-DOUBLED]` |
| Fair-use warnings (all AI surfaces) | 75% / 90% banner, trial "come back after midnight" dialog, "See usage" to `/me#usage` (`#1060`); global-ceiling margin (`#1064`) | 🟢 live | owner (Premium account): no banner below 75%; at 75% or more the banner shows at 390 px; "See usage" lands on the card; trial pop-up at the daily limit |
| Check & Improve (topic detection) | fill-only deterministic chapter guard (`#1063`) | 🟢 live | owner D59b: 3 fresh trig proofs, typed / photo / multi-question |
| Chapter Test / Break reminder | break pop-up gone (`#1067`, `#1081`) | 🟢 live | owner: a 30-minute Chapter Test shows no pop-up; the signed-in 6-route smoke |
| Pricing / checkout / top-ups | NOT moved to live (`#1086`, `#1088` deferred) | 🔴 dark / unmerged | Razorpay go-live (external) |
| Admin diagram tools | `/admin/diagram-compare`, `/admin/diagram-quality` and the two paid routes removed by `#1087` | 🟢 removed | `#1087` (`0588b591`); E, A and CI-1 each reported both routes 404 after Railway rolled (about 5 minutes after Vercel) |

> **2026-10-07 — WAVE B-18 (GRADING CLIENT + PROGRESS, CONTROLLER B): J2a (`#979` `678b9811`), J2b (`#980` `480b619c`), FLAKE-PDF (`#995` `67b2873c`), ME PR-2d (`#997` `d8a7d2f4`); trunk `d8a7d2f4`. J2 is LIVE ON DEPLOY BUT DARK: `GRADING_JOBS` is OFF in production until Controller A's J3; `#995` and `#997` are live on deploy (no flag).**
> ★ **FIVE SURFACES CAN NOW GRADE IN THE BACKGROUND (Check & Improve papers, Worksheets, Chapter Test, Full Mock, Quick Practice batch > 1) WHEN THE SERVER SWITCH IS ON; UNTIL THEN EVERY SUBMIT IS TODAY'S PATH.** Cells below flip only where a surface moved; Scope stays Settling for the grading surfaces (J3 and its live measurement are still to come). Rollouts and live records: `CURRENT_STATE.md`.

### 🟡 Check & Improve papers (signed in) + Worksheets — **ONE SYNCHRONOUS GRADE REQUEST → OPT-IN BACKGROUND GRADING (202 + POLL, ROWS ONE BY ONE, PROVISIONAL UNTIL FINAL, RESUME AFTER A RELOAD, "GRADE THE REMAINING N"); TODAY'S PATH WHEN THE SWITCH IS OFF — MERGED, DARK (`#979`, `#980`)**
- Live: `GRADING_JOBS` OFF → every submit 200, unchanged (smoke PASS) *(controller)*. The job path is **unmeasured live** → `[FU-B18-J3-LIVE-JOB-PATH]`. Open: `[FU-J2-OWNER-WORDING]`.

### 🟡 Chapter Test + Full Mock — **SYNCHRONOUS UPLOAD GRADE → OPT-IN BACKGROUND GRADING; THE JOB STORES PAPER + OBJECTIVE + FROZEN SCORE + CODE (CT) / THE AWAITING-UPLOAD SESSION (FM); INTERRUPTED FINAL ROWS RECORDED — MERGED, DARK (`#980`)**
- Live: as above (OFF = today's path). Open: `[FU-J2B-CI-INTERRUPTED-IDS-CONTRACT-6]`.

### 🟡 Quick Practice (batch > 1) — **ONE GRADE PER BATCH → OPT-IN BACKGROUND GRADING WITH A RESUME STRIP; THE ONE RECORD WRITTEN AT DONE — MERGED, DARK (`#980`)**
- Batch = 1, single checks, HPQ and the signed-out free check are **unchanged** (guard + runtime pins).

### ✅ Check & Improve / Worksheet / Chapter Test / QR photo upload (page tray) — **A ONE-FRAME WINDOW WITH GRADE LIVE ON A STALE 1-PAGE PHOTO → THE PAYLOAD IS RETRACTED IN THE SAME COMMIT (LAYOUT EFFECT; FIVE HOSTS) — LIVE (`#995`)**
- Live: 3/3 runs, ONE 2-page PDF, both pages graded *(agent-reported, PASS)*. `[FU-CI-FLAKE-CI-PDF-6MB]` closed.

### ✅ Me / Progress (careless-marks card) — **SHOWN BELOW THE 6-GRADED-ANSWER GATE → GATED BY THE IMPORTED WEAKNESS RUNG — LIVE ON DEPLOY (`#997`); live check PENDING**

### ✅ Weak Area Practice — **A TOPIC NAMED FROM ONE MISS, A RAW ID, "0% COMPLETE", A DEVICE-LOCAL STATUS, "CLOSED THIS WEEK" (MASTERY-SOURCED, ALWAYS 0) → NAMES / COUNT / BADGE / PATH / STATUS ONLY ABOVE THE GATE AND FROM THE SYNCED MODEL; "CLOSED THIS WEEK" REMOVED — LIVE ON DEPLOY (`#997`); live check PENDING**
- Open: `[FU-B18-WEAKAREA-LOCAL-LIST]` (order, "Start Targeted Session" pick, learning-path generator, hidden below-gate path).

### ✅ Second-device parity — **`#970` HYDRATION FIX UNMEASURED LIVE → MEASURED: DEVICE B SHOWED DEVICE A'S WRONG-ANSWER LOG ON FIRST LOAD (1273 MS) — PASS (live `#970` L1, 7 Oct)**
- Flips the 🟡 cell recorded by the ME-ENGINE-1 block to ✅; `[FU-B18-L1-SECOND-DEVICE-PULL-LIVE]` closed.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No auth, pricing, Login, Landing, HPQ, free-check, Notes, Tutor or server file changed in these four PRs. Server grading was Controller A's (J0 / J1, not described here).

### 📋 Scope discovered? — **YES (one item)** — logged in `DECISION_LOG.md` (2026-10-07, wave B-18 J2) and in §2a below; Scope = Settling for the grading surfaces.
- **Stacked client PRs vs the required `lane-overlap` check:** a PR stacked on an open PR is lane-overlap RED on both while both are open (`#979` / `#980`); a large client lane must be split into independent merge units, or the second PR opened only after the first merges.

> **2026-10-07 — WAVE B-18 (PROGRESS + TUTOR, CONTROLLER B): ME-ENGINE-1 PR-1 (`#964` `dfb83379`), PR-2 (`#968` `bab5ad0d`), PR-2b (`#970` `d1a8e88f`), PR-2c (`#983` `984bd663`); trunk `984bd663`. LIVE on deploy (no flag); rollouts and OR-LIVE recorded in `CURRENT_STATE.md`.**
> ★ **EVERY PROGRESS SURFACE NOW READS ONE SYNCED MODEL BEHIND ONE HONESTY GATE: ME / PROGRESS, THE MI WIDGET, THE TUTOR BRIEF, WEAK AREA PRACTICE; MISTAKES RESOLVE INSTEAD OF DISAPPEARING; A SECOND DEVICE MATCHES THE FIRST.** **No matrix cell value changes:** Me / Progress and Tutor / Learn already read Scope = Settling with their completion cells as recorded; this wave changes the data they read and what they withhold, not their recorded build / redesign / verify status. Me / Progress `Verified` stays as recorded: the second-device pull (L1) is OWED live (`[FU-B18-L1-SECOND-DEVICE-PULL-LIVE]`).

### ✅ Me / Progress (data) — **DEVICE-LOCAL + PER-SURFACE FIGURES, MISTAKES DELETED ON RE-GRADE → ONE SHARED SYNCED READ MODEL (`progressReadModel.ts`: IST TODAY, 7 / 14 / 30 / 120 DAYS, 26 BOARD CHAPTERS, GRADED-ONLY TESTS, PAGINATED); WEAKNESS NAMED ONLY ABOVE ONE GATE — LIVE (`#964`, `#970`)**
- Live: B == A for synced mistakes; nothing named below the 6-graded-answer gate *(agent-reported)*. Open: `[FU-ME1-NO-TODAY-ON-ME]` (→ ME-REPORT-1), `[FU-ME-GATE-COPY]`, `[FU-ME2-TUTOR-ACTIVITY-NOT-RENDERED]`.

### ✅ MI sidebar widget (data; navy-sidebar chrome only) — **OLD MI-ENTRY SOURCE, MARKS LOST = MI-ENTRY SUM → THE SHARED MODEL, MARKS LOST = THE GRADED STREAM (= ME), NAMES NOTHING BELOW THE GATE; MIC H3 AMENDED UNDER THE OWNER'S FOUR CONDITIONS (146 → 148) — LIVE (`#970`)**
- Open: `[FU-B18-WIDGET-HIDES-TOTAL-BELOW-GATE]`. Scope discovered → §2a.

### ✅ Tutor brief — **DEVICE-ONLY WEAK AREAS, CONCEPTS NAMED AT 2 GRADED ANSWERS → THE SHARED MODEL WITH ME'S MONTH WINDOW, GROUPS AND GATE, IMPORTED; PIN ME == BRIEF == MODEL — LIVE (`#968`, `#970`)**

### ✅ Weak Area Practice — **"MASTERY %", MASTERY BAR, "OVERALL MASTERY", DEVICE-LOCAL ATTEMPTS, FAKE 0%, DIFFICULTY FROM MASTERY, "ALL YOUR TOPICS ARE LOOKING STRONG" WITH ZERO EVIDENCE → NO MASTERY ANYWHERE, ACCURACY / ATTEMPTS FROM THE MODEL, DIFFICULTY FROM MARKS LOST, HONEST "NOT ENOUGH GRADED YET" PER PAPER, NEVER PRAISE — LIVE (`#970`, `#983`)**
- Live: 6 views honest at 0 graded *(agent-reported)*. Open: `[FU-B18-WEAKAREA-LOCAL-LIST]`, `[FU-B18-WEAKAREA-OTHER-LOCAL-FIGURES]`, `[FU-B18-WEAKAREA-WINDOW-LABEL]`, `[FU-B18-WEAKAREA-REVIEWS-MASTERED]`, `[FU-B18-WAP-CTA-HARDCODED-COLOR]`.

### ✅ Mistake history (no user surface of its own) — **A RE-GRADE OR LATER CORRECT ATTEMPT DELETED THE MISTAKE → RESOLVED (`resolvedAt` / `resolvedBy`, SYNCED); "WON BACK" = A LATER CORRECT ATTEMPT ONLY — LIVE (`#964`)**
- Live: `resolvedBy: 're-grade'` persisted, not deleted *(agent-reported)*. Open: `[FU-ME1-WONBACK-UNREACHABLE]`, `[FU-ME1-SYNTHETIC-WONBACK]`.

### ✅ Free-check replay — **RECORDED EVERY ANSWER → RECORDS GRADED ANSWERS ONLY — LIVE (`#964`)**
- Open (kept): `[FU-B15-FREECHECK-V2]`.

### ✅ Tutor activity — **NOT RECORDED; A FAILED TURN COUNTED (`#968`) → DOUBTS TIMESTAMPED + SYNCED (`doubtsAt`), RECORDED ONLY AFTER A SUCCESSFUL REPLY — LIVE (`#968`, `#983`; a Tutor 500 wrote nothing, live)**
- Open: `[FU-ME2-TUTOR-ACTIVITY-NOT-RENDERED]`, `[FU-ME2-DOUBTSAT-GROWTH]`.

### 🟡 Second-device parity — **DEVICE B NEVER PULLED THE WRONG-ANSWER LOG (HYDRATE RACE) → SYNCED LOG + HYDRATION WAITS FOR PENDING WRITES (`#968`, `#970`); THE LIVE PULL IS OWED**
- Live L1 unmeasured during `[PROD-AI-500]` → `[FU-B18-L1-SECOND-DEVICE-PULL-LIVE]`.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No grading, auth, pricing, Login, Landing, Practice, Check & Improve, Chapter Test, Full Mock or Worksheet file changed in these four PRs; ME-ENGINE-1 PR-3 (concepts) did not run.

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-10-07, wave B-18, per `CLAUDE.md` §10)*
- **Me / Progress synced fields ↔ the DPDP export (Scope = Settling):** a new synced Firestore LOCATION must be added to the DPDP map (`src/services/studentDataMap.ts`), and `server/services/accountExport.test.cjs` pins those locations — so a client lane that adds one breaks a `server/**` test. `#968` added `doubtsAt` / `wrongAnswerLog` as FIELDS on already-mapped docs instead.
- **MI sidebar widget ↔ the MIC ops gate (Scope = Settling):** `check_improve_convergence_acceptance.mjs` (MIC H3) pinned the widget's old data source, so changing the widget's data needs a gate amendment under the owner's four conditions.

### 📋 Scope discovered? — **YES** — the DPDP map ↔ `accountExport.test.cjs` coupling and the MIC gate pinning the widget's source. Logged in `DECISION_LOG.md` (2026-10-07, wave B-18) and in §2a above; Scope = Settling.

> **2026-10-07 — WAVE CI1 (CI, CONTROLLER C): FU-CI1-NIGHTLY-RESTORE (`#981` `63e94564`); trunk `63e94564`. NO SURFACE MOVES.**
> `#981` changed two CI workflows (`quality-gate.yml`, `lane-overlap.yml`) and four ops scripts (`ci_speed_acceptance.mjs` and three acceptance gates); **zero product files**. No product surface moved, no cell flips, and no scope was discovered on any surface. Recorded explicitly per `CLAUDE.md` §10 — a silent tracker is indistinguishable from an unchecked one.

> **2026-10-07 — WAVE CI1 (CI, CONTROLLER C): CI-SPEED-1 (`#969` `c6068552`); trunk `c6068552`. NO SURFACE MOVES.**
> `#969` changed CI workflows, CI scripts, `vercel.json` (`ignoreCommand` line only), the vitest config and one guard test; **zero product files**. No product surface moved, no cell flips, and no scope was discovered on any surface. Recorded explicitly per `CLAUDE.md` §10 — a silent tracker is indistinguishable from an unchecked one.

> **2026-10-06 — WAVE B-17 (SYLLABUS, CONTROLLER B): QUICK-FIXES-1 PR-1 (`#955` `6259187b`), PR-2 (`#956` `5cd9d97e`), PR-3 (`#958` `613d8996`); trunk `613d8996`. LIVE on deploy (no flag); rollouts and OR-LIVE recorded in `CURRENT_STATE.md`.**
> ★ **PRACTICE "FULL SUBJECT" WORKS FOR THE FIRST TIME SINCE APRIL; EVERY SURFACE THAT SERVES OR TEACHES CBSE CONTENT FOLLOWS THE OWNER'S SEVEN RULINGS; THE NOTES GAIN NCERT FIGURES THAT FIT THE PHONE.** **No matrix cell value changes:** every moved surface's completion cells already read ✅ (or keep their recorded reasons); this wave changes what they serve and how a figure is sized, not their recorded build / redesign / verify status. Full Mock `Verified` ⬜ stays ⬜ (agent-driven only).

### ✅ Practice — quick practice, "Full subject" scope — **ONE CHAPTER (REAL NUMBERS / CHEMICAL REACTIONS) SINCE `2888129b` (2026-04-11) → EVERY IN BOARD CHAPTER, ≤ 30% EACH, SEEDED — LIVE (`#955`)**
- Live: 8 chapters per set, Maths + Science, max share 13% *(agent-reported)*. Open: `[FU-PRACTICE-NO-TOPIC-DEFAULT-CHAPTER]`, `[FU-HUB-FULLSUBJECT-COPY]`, `[FU-B17-QP-HEADER-COUNT-MISMATCH]`.

### ✅ Practice / Worksheets / Chapter Test / Full Mock — question pools — **8,124 SERVED ROWS INCL. ROWS THE OWNER'S 7 RULINGS PUT OUT → 8,052 (OFFICIAL WITHHELD, LAZYTOPPER REMOVED / REPAIRED; 9 CORROSION RELABELS) — LIVE (`#956`)**
- Live: 176 + 169 unique ids drawn, 0 withheld / ruled out *(agent-reported)*. Open: `[FU-B17-GUARD-BANK-TEXT]`, `[FU-B17-ROW-QUALITY]`.

### ✅ HPQ pages, the Predicted layer, the promptD fallback — **M-TRI-6 + RULED-OUT ROWS SERVED → REMOVED (PROMPTD 288 → 285, HPQ 129 → 128) — LIVE (`#955`, `#956`)**
- Open: `[FU-B17-PREDICTED-CHAPTER-MAP]`.

### ✅ Notes pages + figures + the CBQ / Questions tab — **NO FIGURES FOR THE NEW SECTIONS, 183 px AT 390, RANCIDITY / √p TEXT → NCERT FIG 9.2, 9.3, 10.5, 12.15; FIGURES FILL THE CARD (256 px) AND OPEN FULL-SIZE ON TAP; RULED-OUT TEXT REMOVED; TRIG MIND-MAP ROOT = TITLE — LIVE (`#955`, `#956`, `#958`)**
- Live: 13 figures inside cards at 390, 1440 unchanged, enlarge ✕ / Esc / Back, CBQ tabs clean *(agent-reported)*. Open: `[FU-NOTES-FIGURE-TABLET-NARROW]`, `[FU-NOTE-MODAL-FOCUS-TRAP]`. No dark theme exists for notes (recorded, not a defect of this wave).

### ✅ Topic Hub (incl. the legacy hub data) — **ARC COMBINATIONS ROW + RANCIDITY / ANNULUS TEACHING, AND LIVE UNSCANNED LEGACY `data/topicHubContent.ts` + `topicHubV2Full.ts` → REMOVED / REPAIRED, LEGACY FILES CLEANED AND SCANNED BY THE GUARD — LIVE (`#956`)**
- Live: hub pages + prerender clean *(agent-reported)*. Scope discovered → §2a.

### ✅ Tutor — syllabus block + concept-visual catalogue — **BLOCK WITHOUT THE OWNER'S RULINGS; AN "AREA OF COMBINATIONS" CATALOGUE ROW → BLOCK REGENERATED (OWNER `server/**` GRANT, GENERATED BLOCK ONLY); ROW REMOVED; MOTOR / GENERATOR + RANCIDITY CONCEPTS REMOVED — LIVE (`#956`)**
- Live tutor check SKIPPED (no non-student account path) → `[FU-B17-TUTOR-OUT-LIVE-CHECK]`. Scope discovered → §2a.

### ✅ Syllabus guard (CI, no user surface) — **SERVED-SET SCAN OF 7 SURFACES, NO RULING VARIANTS, LEGACY HUBS UNREAD → R1–R7 LABEL VARIANTS + FREE-TEXT, LEGACY HUBS SCANNED; 12 CONTROLS FAIL, 21 NEGATIVES PASS, 0 HITS — CI (`#956`)**

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No grading, auth, pricing, Login, Landing or Check & Improve file changed this wave (Check & Improve's full-subject practice CTA routes through the fixed hub path; no C&I file changed).

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-10-06, wave B-17, per `CLAUDE.md` §10)*
- **Tutor syllabus block (Scope = Settling):** the tutor prompt's syllabus block is GENERATED into `lazytopper/server/prompts/tutorSystemPrompt.cjs` from `src/config/syllabus2026-27.ts`, so any syllabus-module change is a `server/**` change (forbidden in the spec) and couples to any other lane editing that file (A-17's J0 shares it).
- **Topic Hub legacy data (Scope = Settling):** `lazytopper/src/data/topicHubContent.ts` and `topicHubV2Full.ts` were live and unscanned by the guard; they are now in its scan set.

### 📋 Scope discovered? — **YES** — the tutor block's `server/**` coupling and the live legacy hub data. Logged in `DECISION_LOG.md` (2026-10-06, wave B-17) and in §2a above; Scope = Settling.

> **2026-10-06 — WAVE A-16 CLOSE (SYLLABUS, CONTROLLER A): SYLLABUS-FIX-CODE PR-2 (`#953` `decac82a`); PR-1 (`#950` `096f921a`) recorded under B-16 below; trunk `decac82a`. LIVE on deploy (no flag); rollout and OR-LIVE recorded in `CURRENT_STATE.md`.**
> ★ **THE NUMBERS AND RULES BEHIND SEVEN SURFACES NOW FOLLOW CBSE'S 2026-27 SYLLABUS: EXAM TRENDS CHIPS (SUM 80), FULL MOCK (BY UNIT MARKS), WORKSHEET (LABEL ONLY), TUTOR (OUT / FORMATIVE GATE), PREDICTION / HPQ PREDICTED LAYER + EXAM TRENDS CONCEPTS (OUT DROPPED), WEAK AREAS (HUMAN EYE, LIVE-VERIFIED), `/cbse/class-10` (PDF CITES); PLUS QUICK PRACTICE'S COMPETENCY LINE.** **No matrix cell value changes:** every moved surface's completion cells already read ✅ (or keep their recorded reasons); this wave changes the numbers and rules they use, not their recorded build / redesign / verify status. Full Mock `Verified` ⬜ stays ⬜ (agent-driven only).

### ✅ Exam Trends — marks chips — **HAND NUMBERS SUMMING 82 (MATHS) / 79 (SCIENCE) → DERIVED FROM CBSE UNIT MARKS, EXACTLY 80 PER SUBJECT; OUT CONCEPTS DROPPED — LIVE (`#953`)**
- Live: 13 + 13 chips, both sums 80, desktop + mobile *(agent-reported)*. Open: `[FU-A16-EXAMTRENDS-CHIP-LABEL]` (still "~N marks"). Scope discovered → §2a.

### ✅ Full Mock — **PAPER SPLIT BY PER-CHAPTER PERCENT ("as the board distributes it") → THE WHOLE PAPER BY CBSE UNIT MARKS, ASSERTED EVERY SEED — LIVE (`#953`)**
- Live: Maths 6 / 20 / 6 / 15 / 12 / 10 / 11, Science 25 / 25 / 12 / 13 / 5 on drawn papers, 0 unmapped *(agent-reported)*. Open: `[FU-A16-BANK-PDF-JUNK-OPTIONS]` (pre-existing content), `[FU-A16-B-SAV-MELTING-ROWS]` (UNVERIFIED).

### ✅ Worksheet — **ALLOCATION LABEL → "ESTIMATED CHAPTER WEIGHTING" (HONEST: THE WEIGHTS ARE STILL ESTIMATES); ALLOCATION UNCHANGED — LIVE (`#953`)**
- Open: `[FU-A16-WORKSHEET-WEIGHTS]`. Scope discovered → §2a.

### ✅ Tutor — **A GENERIC SYLLABUS GATE → GENERATED OUT / FORMATIVE / LIMIT LISTS (DECLINE OUT, NAME FORMATIVE-ONLY); NON-BOARD TOPIC KEYS → AN HONEST SCREEN; PICKER 13 + 13 — LIVE (`#953`)**
- Live: area-ratio declined, EMI named school-only, `sources-of-energy` honest screen *(agent-reported)*. Open: `[FU-A16-TUTOR-SERVER-KEYCHECK]`.

### ✅ Prediction / HPQ predicted layer + Exam Trends concepts — **"NO TOPICS ARE DELETED", AN UNREAD FORMATIVE LIST, PYTHAGORAS GUARANTEED → REAL OUT ITEMS EXCLUDED, FORMATIVE LIST READ, PYTHAGORAS + 2 ROTATION PAIRS REMOVED — LIVE (`#953`)**
- `predictionCore.orderParity` fixture unchanged and green *(builder-reported)*.

### ✅ Weak areas (Me / Progress) — **HUMAN EYE NEVER EVALUATED → SHOWN (`#950`), NOW LIVE-VERIFIED** *(agent-reported)*
- Mistake Intelligence did not move (sidebar correctly "No mistake patterns yet" after MCQ clicks). Open: `[FU-A16-CANONICAL-25]`.

### ✅ `/cbse/class-10` (Cbse2027 page) + Quick Practice competency line — **PAGE-1 CITES, "THE 40 MARKS STUDENTS LOSE", UNSOURCED 20% / 30% CLAIMS → PAGE-3 CITES, UNIT MARKS READ FROM THE MODULE, THE PDF'S OWN TYPOLOGY (MATHS 46% p8, SCIENCE 50% p9) — LIVE (`#953`)**

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No grading, auth, pricing, Login, Landing, notes, Topic Hub or Check & Improve file changed this wave. Account deletion was exercised live, not changed (`[FU-A16-DELETE-ACCOUNT-NO-CONFIRM]`).

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-10-06, wave A-16, per `CLAUDE.md` §10)*
- **Exam Trends (Scope = Settling):** the chip LABEL renders in `ExamTrendsRanked.tsx` (not `topics.ts`), and `ExamTrendsRanked.test.tsx` freezes an order sorted by `topic.weight`, so a weight change is an Exam Trends test change. Neither was in the spec.
- **Worksheet (Scope = Settling):** the allocation lives in `worksheetModel.weightFor`, outside the spec; `WorksheetGenerator` has no hook.

### 📋 Scope discovered? — **YES** — Exam Trends (label + order test) and Worksheet (allocation source). Logged in `DECISION_LOG.md` (2026-10-06, wave A-16) and in §2a above; Scope = Settling.

> **2026-10-06 — WAVE B-16 (SYLLABUS, CONTROLLER B): SYLLABUS-FIX-CONTENT PR-1 (`#948` `bb57057f`), PR-2 (`#949` `8c3f3c28`), PR-3 (`#951` `9004f753`); and Controller A-16's SYLLABUS-FIX-CODE PR-1 (`#950` `096f921a`); trunk `9004f753`. LIVE on deploy (no flag); rollouts recorded in `CURRENT_STATE.md`.**
> ★ **EVERY SURFACE THAT SERVES OR TEACHES CBSE CONTENT MOVES ON THE SYLLABUS AXIS: ONLY 2026-27 IN CONTENT IS SERVED (QUESTION POOLS, HPQ, PREDICTED, FALLBACK PACKS) AND TAUGHT (NOTES, TOPIC HUB, TUTOR CATALOGUE); THE MISSING IN TOPICS ARE WRITTEN; THE GUARD CHECKS THE SERVED SET; WEAK AREAS COVER 26 CHAPTERS (A-16).** **No matrix cell value changes:** every moved surface's completion cells already read ✅ (or keep their recorded reasons); this wave changes the content they serve, not their recorded build / redesign / verify status. Full Mock `Verified` ⬜ stays ⬜ (agent-driven only).

### ✅ Practice / Worksheets / Chapter Test / Full Mock — question pools — **8,515 SERVED BANK ROWS INCL. OUT-OF-SYLLABUS QUESTIONS → 8,124; 391 WITHHELD, 18 REPAIRED, 77 RELABELLED TO THE CONCEPT TESTED — LIVE (`#948`)**
- Live: 281 drawn ids (141 Maths + 140 Science), 0 in the withheld / removed set; Full Mock clean *(agent-reported)*. Open: `[FU-B16-IN-THIN-EXTRACTION]`, `[FU-B16-FULLSUBJECT-QP-ONE-CHAPTER]`, `[FU-B16-THEOREM-6-7-STEPS]`, `[FU-B16-RECHAPTER]`, `[FU-B16-AI-PYQ-PROVENANCE]`, `[FU-B16-ROW-QUALITY]`.

### ✅ HPQ pages, the Predicted layer, the promptD fallback — **OUT ROWS SERVED → 70 REMOVED (HPQ 11, PREDICTED 30, PROMPTD 29 INCL. THE PERIODIC-CLASSIFICATION PACK); HPQ 140 → 129 — LIVE (`#948`)**
- Live: HPQ Maths 60 + Science 69 = 129 *(agent-reported)*. Open: `[FU-B16-PYTHAGORAS-TOOL-USE-RULINGS]` (promptD M-TRI-6 kept, owner override window).

### ✅ Notes pages + the notes Questions tab — **OUT TEACHING (E.G. SUNRISE/SUNSET REDDENING, AREA RATIO, AREA OF A TRIANGLE FROM COORDINATES, APPARENT DEPTH) AND AN UNFILTERED TAB → REMOVED; HEIGHTS & DISTANCES, AC/DC + DOMESTIC CIRCUITS, MIRROR / LENS APPLICATIONS, P = P1 + P2, THEOREM 10.1 WRITTEN; TRIG RETITLED; TAB FILTERED BY A-16'S MODULE — LIVE (`#948`, `#949`, `#951`)**
- Live: 12 changed pages × 2 widths 200; the Questions tab on 4 pages × 2 widths 3 / 3 matching trunk *(agent-reported)*. Open: `[FU-B16-NOTES-FIGURES]`, `[FU-B16-TRIG-MINDMAP-ROOT-TITLE]`, `[FU-B16-PYTHAGORAS-TOOL-USE-RULINGS]` (coordinate-geometry example 1).

### ✅ Topic Hub — **OUT ROWS SHOWN → 10 REMOVED, 20 IN ROWS AUTHORED (MARKS CHIPS DISPLAY-ONLY ESTIMATES, OWNER D2); APPLICATIONS OF MIRRORS AND LENSES UNDER LIGHT; "✦ VISUAL" BADGES CHECKED HONEST — LIVE (`#949`)**
- Live: OUT hub rows gone; Light applications row live *(agent-reported)*. Scope discovered → §2a.

### ✅ Tutor — concept-visual catalogue — **3 OUT VISUALS OFFERED + A SUNRISE/SUNSET LABEL → DROPPED; LABEL RETARGETED TO "Scattering of light (Tyndall effect, blue sky, red danger signals)" — LIVE (`#949`, owner grant of 4 lines in A-16's file)**
- Live: tutor 200 on-topic *(agent-reported)*. Scope discovered → §2a.

### ✅ Syllabus guard (CI, no user surface) — **EXACT-STRING CHECK OF THE `subtopic:` FIELD → A SCAN OF THE SERVED SET (7 SURFACES) AGAINST THE ONE REFERENCE MODULE, 0 HITS, CONTROLS FIRE — CI (`#951`)**
- Open: `[FU-B16-GUARD-CHAPTER-VOCAB]`, `[FU-B16-GUARD-LIMITS]`, `[FU-B16-PHRASE-RECOGNISER]`.

### ✅ Weak areas (Me / Progress, Controller A-16) — **25 CANONICAL CHAPTERS, HUMAN EYE NEVER EVALUATED → THE 26 BOARD CHAPTERS — LIVE (`#950`; live check with A-16's PR-2 OR-LIVE)** *(A-16-reported)*
- Open: `[FU-A16-CANONICAL-25]`, `[FU-A16-MASTERYKEY-CONTROL]`.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No grading, auth, pricing, Login, Landing or Check & Improve file changed this wave.

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-10-06, wave B-16, per `CLAUDE.md` §10)*
- **Topic Hub ↔ Tutor catalogue (Scope = Settling):** a CI gate (`tutor_visual_catalogue_acceptance.mjs:97-104`) requires every `conceptLabel` in `pages/tutor/conceptVisualCatalogue.data.ts` to match a live Topic Hub row, so a hub row rename or removal is a change to the tutor catalogue too. Neither lane's spec listed the coupling. Topic Hub's `Scope` already reads Settling; the tutor catalogue is set to **Settling** here.

### 📋 Scope discovered? — **YES** — the hub-name ↔ tutor-catalogue coupling. Logged in `DECISION_LOG.md` (2026-10-06, wave B-16) and in §2a above; Scope = Settling.

> **2026-10-06 — WAVE A-15 CLOSE (GRADER, CONTROLLER A): GRADER-CORE-1 PR-3 (`#942` `76447a63`) + PR-2b (`#944` `28ae0354`); HOTFIX-2 (`#945` `b5ff8cdc`) rolled back by `#946` `e2c5bb46`; trunk `e2c5bb46`. LIVE on deploy (no flag); rollouts recorded in `CURRENT_STATE.md`.**
> ★ **THE GRADER MOVES UNDER EVERY GRADING SURFACE (C&I single + multi, Quick Practice, Chapter Test, Full Mock, Worksheet, HPQ / Predicted): CHARGED ONLY FOR GRADED QUESTIONS; ONE 80 s DEADLINE WITH NOT-GRADED (UNCHARGED) FOR UNFINISHED QUESTIONS; ≤ 10-QUESTION PAPERS IN ONE CALL, LARGER ONES CHUNKED; ABSENT FROM EVERY PAGE = NOT GRADED; DETECTION KEEPS MINUS SIGNS AND (OPT-IN) PER-QUESTION SUBJECT / CHAPTER; TRUTHFUL COMMENTS AND THE SCHEMES' HALF-MARKS.** **No matrix cell value changes:** every grading surface's cells already read ✅, and this wave changes server behaviour beneath them, not their recorded status; Full Mock `Verified` ⬜ stays ⬜ (driven by agents only, not the owner). Server-only: no client file changed.

### ✅ Grading — charging (all grading surfaces) — **CHARGED PER REQUEST / PER QUESTION SENT, INCL. COULDN'T-READ, MISMATCH AND TIMED-OUT → CHARGED ONLY FOR GRADED QUESTIONS; A PAPER WITH NOTHING GRADED DOES NOT MARK THE PASS — LIVE (`#942`)**
- Live: mismatch charged 0 (was 1); correct 1; Quick Practice 1 *(agent-reported)*. Open: `[FU-GRADER-UNATTEMPTED-SINGLE-CHARGED]`, `[FU-PREMIUM-WINDOW-COUNTS-UNGRADED]`, `[FU-GRADE-OKFALSE-IS-CHARGED]` (live couldn't-read single not yet measured), the D25 FUs.

### ✅ Grading — timing (C&I multi, Chapter Test, Full Mock, Worksheet papers) — **ONE CALL, BOUNDED ONLY BY `GEMINI_TIMEOUT_MS` (ALL-OR-NOTHING) → ONE 80 s GRADING DEADLINE; ≤ 10 QUESTIONS ONE CALL, > 10 CHUNKED (3 PER CHUNK, PARALLEL), UNFINISHED = NOT GRADED, UNCHARGED — LIVE (`#942`; `#945`'s 8-per-chunk variant rolled back by `#946`)**
- Measured: OA-01 (10 questions, one call) 54.2 s live; the 27-question paper 78.1 s, 26 / 27 graded on PR-3's path (eval key) *(builder-reported; agent-reported)*. Open: `[FU-GRADING-JOBS]`, `[FU-GRADER-SPEED-PAGE-CROPPED-CHUNKS]`, `[FU-CHUNK-THINKING-COST]`, `[FU-IDEMPOTENCY-WAIT-75-VS-80]`. Scope discovered → §2a (`DECISION_LOG.md`, wave A-15 close).

### ✅ Grading — detection (C&I paper upload) — **MINUS SIGNS LOST; ONE SUBJECT / CHAPTER PER PAPER; DUPLICATE PRINTED NUMBERS COLLIDE → MINUS SIGNS KEPT (TEXT LAYER); PER-QUESTION ID / SUBJECT / CHAPTER UNDER `acceptsV2`; SERVER MERGE BY A UNIQUE PER-QUESTION ID — LIVE (`#942`; client adoption pending)**
- Live: minus signs kept on the owner's paper *(agent-reported)*. Open (B-lane): `[FU-B15-DETECT-V2-PER-QUESTION]`, `[FU-B15-DUP-QNUMBER-TOPIC-MAP]`, `[FU-UPLOADS-KEYED-BY-QNUMBER]`.

### ✅ Grading — marking (all grading surfaces) — **FALSE COMMENTS, SIGN-DROP CHARGES, ECF THROUGH A FUDGED STEP, WHOLE-MARK SLIP COSTS, LANGUAGE DEDUCTIONS → TRUTHFUL COMMENTS, SIGN-SAFE QUOTES, NO ECF AFTER A FUDGED STEP, THE SCHEMES' HALF-MARKS, NO LANGUAGE DEDUCTIONS; ABSENT = NOT GRADED — LIVE (`#942`, `#944`)**
- Measured: total exact 92.8, type 97.5; live OA-01 14.5 / 24 vs 15 *(builder-reported; agent-reported)*. Open: `[FU-RULE6-HINGLISH-STILL-LIVE]`, `[FU-UNTYPED-DEDUCTIONS]`, `[FU-SLIP-WEIGHT]`, `[FU-GRADER-CT-LINE-JOIN]`, `[FU-B-PENDING-COPY]` (client copy), `[FU-G3-NOTGRADED-COPY]`.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No client file changed this close (server-only PRs). The free check stays v1 → `[FU-B15-FREECHECK-V2]` (the owner's next client priority). Notes, Topic Hub, Exam Trends, Pricing, Login, Tutor, Me / Progress unchanged.

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, 2026-10-06, wave A-15 close, per `CLAUDE.md` §10)*
- **Check & Improve / grading (Scope already Settling):** a synchronous request cannot promise a full 38–39-question board paper (the slowest chunk decides it; HOTFIX-2 rolled back) → background grading jobs → `[FU-GRADING-JOBS]`.
- **Premium fair use (no matrix row):** the premium meter counts model cost, not graded questions → `[FU-PREMIUM-WINDOW-COUNTS-UNGRADED]`.

### 📋 Scope discovered? — **YES, on surfaces whose `Scope` already reads Settling** (Check & Improve; the grading behind every graded surface), so no cell changes. Logged in `DECISION_LOG.md` (2026-10-06, wave A-15 close) and in §2a above.

> **2026-10-05 — WAVE B-15 (RESULTS, CONTROLLER B): SCORECARD-MI-1 (`#935` `dd338130`, `#940` `834fea7c`) + CBQ-ENTRY-1 (`#938` `fdfdff11`, `#939` `4de266dc`); and WAVE A-15's merged GRADER-CORE-1 PRs (`#936` `532d3635`, `#937` `9678a259`, `#941` `07936091`, Controller A), trunk `834fea7c`. LIVE on deploy (no flag); every rollout is recorded in `CURRENT_STATE.md`.**
> ★ **EVERY SURFACE THAT SHOWS A GRADE OR A MISTAKE MOVES ON THE RESULTS AXIS (THE OWNER'S TAXONOMY AND WORDING FROM ONE MODULE; MARKS, NOT COUNTS; HONEST NOT-GRADED STATES; RE-GRADES REPLACE); PRACTICE HUB AND THE LANDING PAGE GAIN A CBQ ENTRY; THE GRADER (A) MOVES TO ONE CORE.** **No matrix cell value changes:** every moved surface's cells already read ✅ (Check & Improve, Quick Practice, Practice Hub, HPQ / Predicted, Worksheet, Chapter Test, Me / Progress); the three non-✅ cells it touches keep their recorded reasons — Tutor `MI` 🟡 (the independent Stage-3 gap, untouched), Home `MI` 🟡 (mobile renders an honest empty state by design; `[FU-B15-MOBILE-HOME-MI-CARD]` re-confirms it), Landing `Verified` 🟡 (owner both-width confirmation; the CBQ button was verified live by an agent, not the owner) — and Full Mock `Verified` ⬜ stays ⬜ (Full Mock was driven by agents only). The moves are recorded here as status lines *(builder-reported; live evidence agent-reported or controller-verified)*.

### ✅ Results surfaces — scorecards (`ResultsScorecard` + variants: Quick Practice / Worksheet / Chapter Test / Full Mock / C&I) — **COUNTS UNDER THE OLD GROUPING (conceptual + calculation = "knowledge", silly + presentation = "careless") → THE OWNER'S GROUPS IN MARKS ("Marks to gain — learn this" / "— the quickest wins" / "— you already know this", then "Not attempted — not counted as a mistake" and "reason not recorded"), SUMMING TO TOTAL − AWARDED; NOT-GRADED ANSWERS LISTED, "X OF Y GRADED" — LIVE (`#935` wording, `#940` marks)**
- Live: the owner's P01 / P02 on his account sum exactly (10.5 = 24 − 13.5; 34.5 = 67 − 32.5); T1 10 / 10 chapters *(controller-verified; agent-reported)*. G3 2833 / 2833; old count-only records keep counts with units (G5). Open: `[FU-B15-SCORECARD-WORKSHEET-WORDING]`, `[FU-B15-STEP-PART-LABELS]`, `[FU-B15-STEP-NUMBERING]`.

### ✅ Graded PDFs — both (the C&I graded PDF; the Worksheet / Chapter Test / Full Mock PDF) — **COUNT CHIPS → MARKS CHIPS (`data-marks`) IN THE OWNER'S GROUPS; NOT-GRADED ROWS LISTED; CROSSED-OUT WORK APART; THE OWNER'S MISMATCH SENTENCE VERBATIM — LIVE (`#940`)**
- OR-LIVE-2 captured 5 graded PDFs *(agent-reported)*. Open: `[FU-B15-MATHTEXT-SUBSCRIPT-TRIGGERS]` (`a_n` raw).

### ✅ Check & Improve — chips + question text + filing (single, multi, QR, the tutor overlay) — **CHAPTER NAME USED AS THE QUESTION; A MIXED PAPER FILED UNDER ONE SUBJECT; RAW `x^2` ON THE QUESTION LINE → THE REAL (TYPED / DETECTED) QUESTION; EACH QUESTION UNDER ITS OWN SUBJECT + CHAPTER; "Maths + Science · N chapters"; `EquationRender`; MARKS CHIPS PER QUESTION; THE HISTORY LISTS A MIXED PAPER UNDER BOTH SUBJECTS — LIVE (`#935`, `#940`)**
- Live: P01 10 / 10 chapters; P02 26 / 27 graded with Q26 "Not marked — This answer doesn't seem to match the question — check you uploaded the right page" *(controller-verified)*. Open: `[FU-B15-DUP-QNUMBER-TOPIC-MAP]` (a duplicate printed number), `[FU-B15-CI-PAPER-TOPIC-PER-QUESTION]`, `[FU-B15-REOPEN-MISMATCH-WORDING]`, `[FU-B15-REOPEN-SHEET-BELOW-FOLD-390]`, `[FU-B15-W4-TITLE-MIX]`. Scope discovered → §2a.

### ✅ Me / Progress — **COUNTS + "NOT YET CLASSIFIED" (UNTRUE FOR NOT-ATTEMPTED MARKS) → MARKS IN THE OWNER'S GROUPS, A SEPARATE "NOT ATTEMPTED" ROW, AN HONEST "NO REASON RECORDED" SENTENCE; MATHS AND SCIENCE SEPARATE — LIVE (`#935`, `#940`)**
- Live on the owner's account after both papers: subjects separate, numbers reconcile exactly *(agent-reported, comparison)*. Open: `[FU-B15-ME-KEEPING-LESS-THRESHOLD]`, `[FU-B15-ME-GROUP-COLOURS]`.

### ✅ Sidebar Mistake Intelligence widget (`MistakeIntelCard`, desktop shell) — HELD H3 in `#935` → **OLD LABELS, "N CHECKED ANSWERS" = MI ENTRIES, "TOP PATTERN" BY RAW TYPE → LABELS FROM THE MODULE, "CHECKED ANSWERS" = GRADED ANSWERS, THE BIGGEST LOSS IN MARKS PER GROUP — LIVE (`#940`)**
- Live (owner account): "Last 7 days: 75 checked answers, 89.5 marks lost. Biggest loss: Knowledge gap (19 marks)" *(controller-verified)*. Open: `[FU-B15-WIDGET-COUNT-RECONCILE]` (transitional).

### ✅ SurfaceHistory — re-downloaded Worksheet PDF coaching — **COUNTS → MARKS (`#940`)**

### ✅ Tutor — brief + return openers — **THE BRIEF'S TOP TYPE BY COUNT; OPENERS BUCKETING PRESENTATION + SILLY (TRANSITIONAL AFTER `#935`) → THE TOP LOSS IN MARKS; OPENERS IN THE OWNER'S GROUPS; A CROSSED-OUT STEP NEVER QUOTED; AN UNATTEMPTED STEP NEVER A FAULT — LIVE (`#940`)**
- Live (throwaway): Tutor focus = the biggest marks loss *(agent-reported)*. The owner-account Tutor message was not sent (optional owner item). Open: `[FU-B15-TUTOR-BRIEF-SERVER-WORDING]` (server prompt), `[FU-TUTOR-STUDENT-BUBBLE-NESTED-SPAN]`.

### ✅ Home (DesktopHome / MobileHome) — type labels — **OWN LABEL MAPS → THE MODULE'S LABELS — LIVE (`#935`)**
- Mobile Home's MI card stays an honest empty state (the recorded reason for Home `MI` 🟡) → `[FU-B15-MOBILE-HOME-MI-CARD]`.

### ✅ Weak areas + chapter accuracy — **CARELESS-ONLY LOSSES LOWERED ACCURACY; COUNT WEIGHTS → ONLY KNOWLEDGE-GAP LOSSES COUNT AGAINST A CHAPTER, WEIGHTED BY CONCEPTUAL MARKS; NO-REASON LOSSES SKIPPED — LIVE (`#940`)**
- Owner heads-up: weak-area ranks may shift at deploy (`[FU-B15-WRONG-ANSWER-LOG-ORPHANED]`). Open: `[FU-B15-WEAKAREA-MARKS-CLEAR]`.

### ✅ Admin student views — labels — **"FAMILIAR NAMES" FOR COUNT AGGREGATES → HONEST LABELS (CLIENT SIDE) — LIVE (`#935`)**
- Server aggregation unchanged → `[FU-B15-ADMIN-COUNT-SEMANTICS]`, `[FU-B15-ADMIN-MIXED-SUBJECT]`.

### ✅ HPQ / Predicted — "Check my answer" (SolutionChecker) — **MARKS + HONEST STATES + THE OWNER'S MISMATCH SENTENCE (NOT CACHED, NOT RECORDED) — LIVE (`#940`)**
- The server still reports HPQ grades as "quick-practice" → `[FU-B15-HPQ-SURFACE-LABEL]`.

### ✅ Quick Practice / the practice card — **A PRACTICE MCQ CLICK + ITS WRITTEN CHECK = TWO ATTEMPTS → ONE (LATEST WINS) — LIVE (`#940`)**
- A later practice of the same question replaces the earlier attempt → owner ruling owed, `[FU-B15-PRACTICE-CARD-RETRY-SEMANTICS]`.

### ✅ Practice Hub — CBQ entry card (owner addition) — **NONE → "Competency-based questions (CBQs)" → SUBJECT → CHAPTER → THAT CHAPTER'S SECTION-E QUESTIONS; `?cbq=1` OPENS THE CHOOSER; ON PHONES FULLY ON SCREEN — LIVE (`#938`, `#939`)**
- Live: OR-LIVE-CBQ 10 / 10, OR-LIVE-CBQFIX 7 / 7 (390 and 360: 12 / 12 controls above the nav) *(agent-reported)*. Practice Hub stays `Locked` (owner-specified addition, not discovered scope). Open: `[FU-CBQ-CHOOSER-SUBJECT-LOAD]`, `[FU-CBQ-P4-ONE-HELPER]`, `[FU-PRACTICE-HERO-COUNT-BEFORE-BUILD]`, `[FU-CBQ-NO-KILL-SWITCH]`.

### ✅ Landing — CTA — **"Check my answer" ALONE → + "Practise CBQs" (`/practice-hub?cbq=1`), PRERENDERED FROM ITS OWN CI ARTIFACT (WORD-DIFF: THAT BUTTON ONLY) — LIVE (`#938`)**
- Landing `Verified` stays 🟡 (owner both-width confirmation pending; the CBQ screenshots in the end-of-lane message are the owner's approval).

### ✅ THE GRADER (Controller A; not a matrix row) — **TWO GRADING PATHS → ONE CORE BEHIND BOTH ENDPOINTS ON gemini-3.8-flash; A STANDING GOLDEN EXAM AT ZERO AI CALLS; THE CHAPTER-TEST FABRICATION FIXED; THE COPY CHECK ONLY AGAINST STORED SCHEMES — LIVE (`#936`, `#937`, `#941`)** *(A-reported)*

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- The free check stays v1 (counts, labelled) → `[FU-B15-FREECHECK-V2]`. Notes, Topic Hub, Exam Trends, Pricing, Login unchanged.

### 📋 Scope discovered? — **YES, on surfaces whose `Scope` already reads Settling** (Check & Improve, Tutor, Quick Practice), so no cell changes. Logged in `DECISION_LOG.md` (2026-10-05, wave B-15) and in §2a below.

> **2026-10-04 — WAVE B-14 (LOW-END, CONTROLLER B): LOW-END-1 (`#926` `b97f119f`, `#929` `c9621114`, `#931` `d4bbea23`) + AUTHGATE-FIX-1 (`#932` `1165dacf`), trunk `1165dacf` (then `d0c522ba`, A's docs `#933`). LIVE on deploy (no flag); every rollout is recorded in `CURRENT_STATE.md`.**
> ★ **FONTS, FIRST-LOAD WEIGHT, KATEX LOADING AND THE GRADING TRANSPORT MOVE ACROSS THE PRODUCT; CHAPTER TEST AND CHECK & IMPROVE MOVE ON THEIR KATEX AND UPLOAD AXES.** The §2 matrix has no column for load weight, fonts, KaTeX timing or upload transport, so **no matrix cell value changes**; the moves are recorded here as status lines *(builder-reported; live evidence agent-reported)*.

### ✅ EVERY PAGE — fonts (site-wide) — **THREE GOOGLE FONT FAMILIES (114–255 KB / PAGE) → ONE SELF-HOSTED FRAUNCES 700 HEADING FONT + SYSTEM BODY FONT (~35 KB / PAGE) — LIVE (`#926`)**
- Every Space Grotesk heading is Fraunces 700 (incl. Pricing and the `App.tsx` Loading + brand literals); 8 prerender fragments changed font stack only (owner-accepted). Live: one `woff2`, 0 Google Fonts requests *(agent-reported; controller-verified on `/me`)*. Open: `[FU-LOWEND-FONT-CACHE]`, `[FU-LOWEND-ANDROID-FALLBACK]`.

### ✅ EVERY PAGE — start-up work — **GA4 AND THE GOOGLE SIGN-IN FRAME AT START-UP → GA4 AFTER USABLE, SIGN-IN FRAME ONLY ON `/login` (PRE-WARMED) — LIVE (`#926`)**
- Profile C faster on 9 / 9 pages; A / B faster everywhere except `/login` (+0.09 / +0.38 s Ready, pre-warm by design); transfer −22–40% *(agent-reported)*.

### ✅ Practice — ordering performance — **ADJUSTED-SCORE SORT RECOMPUTED PER COMPARISON → DECORATED ONCE; ORDERING IDENTICAL — LIVE (`#926`)**
- Parity kept exactly (26 chapters / 2,167 concepts / 78 seeded sets); longest task −59% (DEV, CPU 4x); Practice profile B Ready 29.2 → 22.1 s live *(builder-reported; agent-reported)*. 300 ms not met → `[FU-LOWEND-L3-5SIGNAL]`. Triangles rubric now imported directly (`[FU-CLEANUP2-TRIANGLES-BARREL]` closed).

### ✅ Notes — per chapter — **EVERY CHAPTER'S SPEC LOADED → ONE CHAPTER'S SPEC — LIVE (`#926`)**
- Live R5 PASS *(agent-reported)*.

### ✅ KaTeX loading (maths rendering, site-wide) — **KATEX IN THE STATIC GRAPH OF EVERY PAGE USING `MathText` (INCL. THE C&I AND CHAPTER TEST FIRST SCREENS, WHICH SHOW NO MATHS) → EAGER (`katexEager.ts`) ONLY WHERE MATHS IS ON THE FIRST SCREEN; C&I IDLE PREFETCH; CHAPTER TEST ON FIRST INTERACTION; PDF EXPORT AWAITS — LIVE (`#926`, `#929`, `#931`)**
- Live: Chapter Test no KaTeX before the first interaction 8 / 8, the first tap fetches it 7 / 7; Check & Improve timing unchanged *(agent-reported)*. Open: `[FU-LOWEND-PRACTICE-PDF-GLYPHS]` (Practice PDF exporter, not touched by this wave).

### ✅ Uploads / grading transport (every grading surface) — **ONE ATTEMPT, NO TIMEOUT, RAW ERRORS → 90 s TIMEOUT, ≤ 2 RETRIES WITH ONE IDEMPOTENCY KEY, STAGES, OFFLINE WAIT, PLAIN ERRORS; GRADED AND CHARGED ONCE — LIVE (`#929`)**
- Live: lost reply → same grade on 3 / 3 surfaces, quota −1; same key → ~1 s replay, byte-identical, one charge; offline, stages, plain errors PASS *(agent-reported)*. Stages UI on C&I, Worksheet, SolutionChecker / Practice / HPQ; Chapter Test / Full Mock / Practice batch get retries + plain errors only → `[FU-UPLOAD-STAGES-PAPER-SURFACES]`. The free check: timeout + stages + offline, no auto-retry.

### ✅ Chapter Test — KaTeX axis — **KATEX FETCHED ON MOUNT (BEFORE THE START SCREEN WAS USABLE) → ON FIRST INTERACTION, AWAITED ON START — LIVE (`#929`, `#931`)**

### ✅ Check & Improve — copy axis — **"Choose from gallery" / "Use your phone's scan feature" / "Click to choose a different file" → "Gallery or files" / "Tap Add another page after your first photo." / "Tap to choose a different file" (touch) — LIVE (`#929`)**
- Live D7 PASS; the tip seen on the owner's account on `1165dacf` *(agent-reported; controller-verified)*. `[FU-PICKER-LABEL-PDF]` and `[FU-CI-MULTIPAGE-TIP-COPY]` closed.

### ✅ Paid AI endpoints — entitlement checks — **TIGHTENED (owner-ordered security hotfix; details: private audit request) — LIVE (`#932`)**
- Signed-in students get one silent sign-in refresh before any message; signed-out behaviour and the free check unchanged *(agent-reported, OR-LIVE-3; the signed-out free check row is owner-owed)*.

### 📋 Scope discovered? — **NO surface scope set to Settling.** The scope extensions this wave (`studentDataMap.ts` for the new store, `ChapterTestPage.tsx` / `MathText.tsx` / the C&I call site for KaTeX timing, `worksheetPdfExport.ts` and the heading files for the owner's PR-1 rulings) are same-intent extensions recorded in `DECISION_LOG.md` (2026-10-04, wave B-14), not new surface scope; nothing goes in §2a.

> **2026-10-04 — WAVE A-13 (SEO, CONTROLLER A): SEO-5 (`#925` `b6feaf32`, `#927` `965d1025`, `#928` `9651232b`, `#930` `b2b29119`), trunk `b2b29119` (then `d4bbea23`, B's `#931`). LIVE on deploy (no flag); every rollout is recorded in `CURRENT_STATE.md`.**
> ★ **THE PRERENDERED SEO PAGES MOVE ON THE FIRST-PAINT AXIS (a phone now gets the phone capture), INDEX MONITORING IS NEW, AND A NEW PUBLIC PAGE `/check-your-answer` IS LIVE AND LINKED FROM FIVE PLACES.** The §2 matrix has no column for first paint, indexing or inbound links, and `/check-your-answer` has no matrix row (a public guide page, not a study surface), so **no matrix cell value changes**; the moves are recorded here as status lines *(builder-reported; live evidence agent-reported)*.

### ✅ PRERENDERED SEO PAGES — first screen on phones (every advertised page; first-paint axis) — **ONE 1280 px CAPTURE FOR EVERY CLIENT (DESKTOP SIDEBAR ON A PHONE, THEN A "Loading..." SWAP) → 390 + 1280 CAPTURES SERVED BY DEVICE, NO "Loading..." ON THE FIRST ROUTE — LIVE (`#927`)**
- Production, 360 px Android, cache off: "Loading..." Notes 2835 → 0 ms (A) / 9225 → 0 ms (B), Topic Hub 1756 / 7231 → 0, Exam Trends 562 / 2074 → 0; layout at first paint desktop sidebar → mobile 18 / 18; Ready earlier on every cell; variants right for 7 client classes; `/__desktop/*` `X-Robots-Tag: noindex` *(agent-reported)*. Open: profile-B LCP later (`[FU-SEO5-PR2-3G-LCP-LATER]`), Notes CLS 0.09, Notes A TBT +34%. Pinned by `PRERENDER_DEVICE_VERIFY` (CI build), `vercelMiddleware.test.ts`, `routeChunks.guard.test.ts`, `App.firstPaint.test.tsx`.

### ✅ INDEX MONITORING (new capability, not a page) — **NONE → A WEEKLY READ-ONLY URL INSPECTION REPORT FOR EVERY SITEMAP URL — LIVE (`#925`)**
- Mondays 06:00 IST + manual; run `37187972090` → 62 rows == 62 sitemap URLs; only `/` indexed, 61 need a manual request *(agent-reported)*. It cannot request indexing. Pinned by `indexStatusReport.guard.test.ts` (11 tests).

### ✅ `/check-your-answer` — "How CBSE examiners mark Class 10 answers" (NEW public page) — **NONE → INDEXED, SELF-CANONICAL, IN SITEMAP + llms (63), PRERENDERED AT BOTH WIDTHS; OWNER-APPROVED TEXT; SUBSCRIPTS + "often" — LIVE (`#928`, `#930`)**
- Production: 200, `index,follow`, canonical self, two device variants, text == the owner-approved text, 11 links 200; Unicode subscripts and "often marked separately" live *(agent-reported)*. Every example matches CBSE's published marking-scheme PDF (2024 Maths 30/5/1 Q21(a), 2024 Science 31/5/3 Q25, 2025 Science 31/1/3 Q26) *(builder-reported; owner-approved)*. Owner-owed: Search Console request + Bing.

### ✅ Landing, Check & Improve, Exam Trends, Pricing (footer), Notes (26 pages) — inbound-link axis — **NO LINK TO THE GUIDE → ONE PLAIN LINK EACH — LIVE (`#930`)**
- 390 and 1440: each present once, `href="/check-your-answer"`, the click reaches the guide; links in the prerendered HTML for both UAs except `/check-improve` (not prerendered, by design) *(agent-reported)*. The signed-in Home has no link (`[FU-SEO5-PR4-SIGNED-IN-HOME-LINK]`); the C&I link uses the browser-default style (`[FU-SEO5-PR4-CI-LINK-STYLE]`).

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No study surface's behaviour changed beyond the first paint and the added links. `/check-improve` is not prerendered and still `noindex` (its ~40 ms "Loading…" is pre-existing, owner-accepted).

### 📋 Scope discovered? — **NO surface scope set to Settling.** `/check-your-answer` was planned by the spec (G1–G2). The activity-log name and the signed-in Home link are limits logged as FUs. Logged in `DECISION_LOG.md` (2026-10-04, wave A-13); nothing goes in §2a.

> **2026-10-04 — WAVE B-13 (UPLOAD, CONTROLLER B): UPLOAD-2-FIX-1 (`#923` `c29c81cb`), trunk `c29c81cb`. ⚠ MERGED BUT NOT LIVE when written — Vercel did not build `c29c81cb`; the rollout is recorded in `CURRENT_STATE.md` once it happens.**
> ★ **EVERY P5 PHOTO HOST MOVES ON THE UPLOAD AXIS: ON A PHONE (COARSE POINTER) THE FIRST PHOTO AND "ADD ANOTHER PAGE" OFFER "📷 TAKE PHOTO" (REAR CAMERA, ONE FILE) AND "🖼 CHOOSE FROM GALLERY" (SEVERAL); DESKTOP UNCHANGED.** The moved surfaces' §2 cells already read ✅ — except Full Mock `Verified` ⬜, which stays ⬜ — and the matrix has no upload column, so **no matrix cell value changes**; each move is recorded below as a status line, per host, from the builder's P5 list *(builder-reported)*. None is live yet, so none is marked LIVE.

### 🟡 Page tray — "Add another page" (PageTray, every multi-page host) — **GALLERY ONLY ON ANDROID → "TAKE PHOTO" + "CHOOSE FROM GALLERY" — merged, NOT live (`#923`)**
- Before (production `b59a7673`, 390 touch): ONE input, `image/jpeg,image/png`, `capture` null, `multiple` true — the owner's bug reproduced live. After: coarse pointer → camera input `capture="environment"`, no `multiple` + gallery input `multiple`; fine pointer → unchanged "+ Add another page" *(builder-reported; pins (a)–(d), harness screenshots)*. Owner Android acceptance OWED.

### 🟡 Check & Improve — question AND answer first photo — **"CAMERA / FILES" TOGGLE (capture on a `multiple` + PDF input) → "TAKE PHOTO" + "CHOOSE FROM GALLERY" — merged, NOT live (`#923`)**
- Given F4 although the P5 rubric counted it reachable: Chrome on Android ignores `capture` on a PDF-accepting `multiple` input (an inference, not a device test). Gated on `coarsePointer` instead of `!isDesktop`; also inside the tutor overlay (same page component). `DesktopCheckImprovePage.upload2.test.tsx` (answer, question, fine CONTROL) *(builder-reported)*.

### 🟡 HPQ / Practice — "Check my answer" (SolutionChecker, incl. collect mode) — **NO CAMERA ON ANDROID → "TAKE PHOTO" + "CHOOSE FROM GALLERY" — merged, NOT live (`#923`)**
- `multiple={!collectMode}` took the camera away outside collect mode; collect mode (no `multiple`) gets the same two buttons as the same component. `uploadPaths.test.tsx` (SC, SC collect, fine CONTROL) *(builder-reported)*.

### 🟡 Chapter Test + Full Mock — paper upload (ChapterTestUploadPanel) — **NO CAMERA ON ANDROID → TWO CHOICES — merged, NOT live (`#923`)**
- `uploadPaths.test.tsx` (CT) + harness screenshots *(builder-reported)*. Full Mock `Verified` stays ⬜.

### 🟡 Worksheet — grading upload (WorksheetGradePanel) — **NO CAMERA ON ANDROID → TWO CHOICES — merged, NOT live (`#923`)**
- `uploadPaths.test.tsx` (WG) + harness screenshots *(builder-reported)*.

### 🟡 QR answer upload (phone page `/u/:token`) — **NO CAMERA IN ANY MODE → TWO CHOICES IN ALL MODES — merged, NOT live (`#923`)**
- Photo / document / question modes; the input drops `capture` on a coarse pointer (the camera is its own input). `QrAnswerUploadPage.crop.test.tsx` (3 modes, camera → crop, fine CONTROL) *(builder-reported)*.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- No other `type="file"` exists under `lazytopper/src` *(builder-reported, src grep)*. No other page changed.

### 📋 Scope discovered? — **NO.** P5 was an open premise the spec planned for, and F4 pre-decided the treatment. Nothing logged in §2a.

> **2026-10-04 — WAVE B-12 (UPLOAD, CONTROLLER B): UPLOAD-2 (`#920` `2492bb67`), trunk `2492bb67`. LIVE on deploy (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **EVERY P14 UPLOAD SURFACE MOVES ON THE UPLOAD AXIS: A PHONE PHOTO IS CROPPED (OPTIONAL), ROTATED IF NEEDED AND COMPRESSED BEFORE THE SIZE CHECK; SEVERAL PAGES BECOME ONE PDF ON THE DEVICE (MAX 8) — EXCEPT QUICK PRACTICE COLLECT MODE (SINGLE PHOTO).** The moved surfaces' §2 cells (Built / Redesigned / Desktop / Mobile / MI / Verified) already read ✅ — except Full Mock `Verified` ⬜, which stays ⬜ because Full Mock was not driven live this wave — and the matrix has no upload column, so **no matrix cell value changes**; each move is recorded below as a status line, per surface, from the builder's P14 list *(builder-reported)*.

### ✅ Check & Improve — **6 MB / EXIF photo REFUSED → CROP + ROTATE + COMPRESS → ACCEPTED; ANSWER AND QUESTION SIDES TAKE SEVERAL PAGES AS ONE PDF; QR → 3 PAGES → GRADED — LIVE (`#920`)**
- Production, 360 and 1440: before, "That file is 6.0 MB — the limit is 3 MB."; after, crop → "Image loaded, tray 1"; EXIF-6 upright; PDF / type refusals intact. QR: desktop 1440 C&I → phone 360, 3 photos → one 3-page `application/pdf` (1,307,476 B) → graded 2 / 3 *(builder-reported)*. Also inside the tutor overlay (same page component). Owner Android acceptance OWED.

### ✅ HPQ / Predicted — "Check my answer" — **6 MB / EXIF photo REFUSED → ACCEPTED VIA THE CROP STEP; MULTI-PAGE — LIVE (`#920`)**
- Production, 360 and 1440: before "File must be under 3 MB"; after crop → "1 page · sent as a photo"; refusals in the converged copy *(builder-reported)*. Multi-page by vitest (SolutionChecker 3-page PDF) + harness screenshots.

### 🟡 Quick Practice — "Check my answer" (SolutionChecker, collect mode) — **COMPRESS + CROP ON (single photo); MULTI-PAGE WITHHELD — vitest + harness only (`#920`)**
- One compressed, croppable photo per answer; multi-page is withheld because the batch shares one 8 MB body across up to 12 answers (CONTROLLER DECISION UNDER OR-AUTO, PENDING OWNER AUDIT; `[FU-UPLOAD-COLLECT-MULTIPAGE]`). Not driven live on production; owner "Check my answer" acceptance OWED. → §2a (2026-10-04).

### ✅ Worksheet — grading upload (WorksheetGradePanel) — **COMPRESS BEFORE THE GUARD + MULTI-PAGE — vitest + harness only (`#920`)**
- `checkUploadFile(file, "answers")` via `usePageTray` (`WorksheetGradePanel.tsx:296`, docs-builder-verified); 3-page real-jspdf PDF in vitest; harness screenshots at 360 / 768 / 1440 *(builder-reported)*. Live drive OWNER-OWED.

### ✅ Chapter Test + Full Mock — paper upload (ChapterTestUploadPanel) — **COMPRESS BEFORE THE GUARD + MULTI-PAGE — vitest + harness only (`#920`)**
- `checkUploadFile(file, "answers")` via `usePageTray` (`ChapterTestUploadPanel.tsx:52`, docs-builder-verified); 3-page PDF in vitest; harness screenshots *(builder-reported)*. Live drive OWNER-OWED; Full Mock `Verified` stays ⬜.

### ✅ QR answer upload (phone page `/u/:token`) — **SAME CROP STEP (EXIF + ROTATE, ONE DECODE) + PAGE TRAY; 2+ PAGES SENT AS ONE `application/pdf` — LIVE (`#920`)**
- Live end to end as above; `QrAnswerUploadPage.crop.test.tsx` (real jspdf, 3 pages, pickup `application/pdf`) *(builder-reported)*. Closes `[FU-QR-CROP-EXIF-ORIENTATION]`, `[FU-QR-CROP-NO-ROTATION]`, `[FU-QR-CROP-DOUBLE-READ]`.

### ⬜ NO OTHER SURFACE MOVES — stated plainly, per `CLAUDE.md` §10
- `/exam-simulation`, `/tutor/*` (other than the C&I overlay), `/mock-paper/:slug` and `/weak-area-practice` have no file input or drop / paste handler *(builder-reported, src grep)*. No other page changed.

### 📋 Scope discovered? — **YES, one item, Quick Practice** (multi-page in collect mode needs a server-side batch budget). Logged in `DECISION_LOG.md` (2026-10-04, wave B-12) and in §2a below. Quick Practice's `Scope` already reads **Settling**, so no cell changes.

> **2026-10-04 — WAVE A-12 (ROUTING + SEO, CONTROLLER A): ROOT-URL-1 (`#917` `5f168207` + `#919` `db4862a2`), trunk `db4862a2`. LIVE on deploy (no flag); both rollouts, each a hidden rolling release, are recorded in `CURRENT_STATE.md`.**
> ★ **EVERY SURFACE MOVES ON THE URL AXIS (now at the domain root; old `/app/…` URLs 308 there) AND THE NON-SITEMAP SURFACES MOVE ON THE CRAWLER AXIS (now `noindex,follow`); NOTES MOVES ON ITS HEAD.** The §2 matrix has no column for URL, indexing or head text, and no page's visible content changed, so **no matrix cell flips**; the moves are recorded here as status lines.

### ✅ ALL SURFACES (URL axis, not a matrix column) — **`/app/<path>` → `/<path>`; EVERY OLD `/app/…` URL ONE 308 WITH THE QUERY KEPT — LIVE (`#917`)**
- Production after both PRs: 20 / 20 sampled old URLs one 308 → 200 at the root, query kept; 20 / 20 root equivalents 200; `/app/assets/*` 404 with no redirect; signed-out pages (Home, Notes, Topic Hub, Exam Trends, Practice, Chapter Test, Full Mock, Pricing, Check & Improve, Practice Hub) 0 console / page errors on desktop and mobile; signed-in `/me`, Practice, Chapter Test, Tutor, PDF export and a graded check PASS on a throwaway account *(agent-reported)*. Google sign-in at the root owner-verified 4 Oct.
- Surface paths elsewhere in this tracker that read `/app/…` are as written for their dates; the live path is now the same path without `/app`.
- Pinned by `noAppPrefix.guard.test.ts` (`NO_APP_PREFIX hits=0`), `crawlerReachability.guard.test.ts` (the retired base redirects once, permanently), `sitemapUrls.guard.test.ts` and `llmsTxt.guard.test.ts` (62 = 62).

### ✅ NON-SITEMAP SURFACES (`/me`, Tutor, `/login`, unknown URLs; crawler axis) — **SHELL `index,follow` → `noindex,follow` (in the file) — LIVE (`#919`)**
- Production, Googlebot UA: `/me`, `/some-unknown-path`, `/tutor/10/Maths`, `/login` → one robots meta `noindex,follow,max-image-preview:large`; Home, `/notes/trigonometry`, `/notes/real-numbers`, `/pricing`, `/topic-hub/trigonometry` → `index` + self canonical + prerendered body *(agent-reported)*. Pinned by `shellNoindex.guard.test.ts`.

### ✅ Notes (content track) — **HEAD "<Topic> — Class 10 Notes & Board Questions" → "NCERT Ch. N · <NCERT title> — Class 10 Notes & Board Questions"; DESCRIPTION LEADS WITH THE CHAPTER — LIVE (`#919`)**
- Production: 26 / 26 notes heads lead `NCERT Ch. N ·`; no description over 155 (magnetic-effects exactly 155) *(agent-reported)*. The visible page is unchanged. Pinned by `staticHeads.guard.test.ts` (`NOTES_NCERT_GUARD_SCOPE: notes=26 pinned=26`). Two blurbs shortened for the head only (D7, pending owner audit).

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- No page component changed in either PR (under `src/pages/**` only two test files moved to root URLs in `#917`: `LegalPage.refund.test.tsx`, `tutor/conceptVisualCatalogue.test.ts`), and no page's visible content changed. The sitemap page bodies are unchanged by `#919` (SITEMAP BODIES CHANGED: 0); `#917` re-captured them at the root.

### 📋 Scope discovered? — **NO surface scope set to Settling.** The moves are inside known scope (owner-ruled URL move + SEO-4). Logged in `DECISION_LOG.md` (2026-10-04, wave A-12); nothing goes in §2a.

> **2026-10-04 — WAVE B-11 (CLEANUP, CONTROLLER B): CLEANUP-2 (`#916` `e36c9c1d`), trunk `e36c9c1d`. LIVE on deploy (no flag change); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **ONBOARDING IS RETIRED (DELETED); QUICK PRACTICE MOVES ON FIRST-LOAD WEIGHT. NO §2 MATRIX CELL FLIPS.** Onboarding has no §2 row; Quick Practice's cells are already ✅ and first-load weight has no column. Each move is recorded below as a status line.

### ⛔ Onboarding (`/app/onboarding`, no §2 row) — **RETIRED · DELETED — LIVE (`#916`)**
- `pages/Onboarding.tsx` and its test are deleted; the route is `<Navigate to="/" replace />` (Home: the landing signed out, the app signed in). Supersedes the WAVE B-10 "✅ Onboarding" status line below; that line stands as written for its date.
- Production signed out: `/app/onboarding` → `/app` (landing) (was → `/app/login`) *(builder-reported)*. **Signed-in check owner-owed** (Home on desktop, `/browse` on mobile). Root `/onboarding` → `[FU-ONBOARDING-ROOT-LIVE]` (after ROOT-URL-1).
- Pinned by `App.onboardingRedirect.test.tsx` (6 tests, incl. "no src file imports `pages/Onboarding`"). Activity-page labels for past visits kept for the admin dashboard.

### 🟡 FIRST-LOAD WEIGHT (not a matrix column) — Quick Practice (row **Quick Practice**, cells already ✅) — **THE OFF "WHY THIS QUESTION" STRATEGY DATA: BOTH PACK1 CHUNKS → TRIANGLES ONLY — LIVE (`#916`)**
- Production, signed out *(builder-reported)*: Practice Triangles 35 req / 787,605 B → 34 / 774,038 B; Electricity 37 / 767,065 B → 36 / 753,528 B; the `trigonometry.pack1` chunk is no longer requested; page text identical.
- 🟡 because `triangles.pack1` is still requested on every visit via `practiceQuestionBuilder.ts:18` → `[FU-CLEANUP2-TRIANGLES-BARREL]`. Signed-in Practice check owner-owed.
- Pinned by `PracticePage.strategyLazy.test.tsx` (no static resolver import; flag ON panel shown; flag OFF identical DOM, 0 resolver loads, with a CONTROL).

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The 13 deleted files were orphans (unreachable from any route), so no live surface lost anything. Worksheet Generator and Chapter Test rendered with 0 page errors after the merge; sign-up and login code is unchanged. No prerendered page, `sitemap.xml` or `llms.txt` changed.

### 📋 Scope discovered? — **NO surface scope set to Settling.** The Triangles barrel edge is a defect in the spec's premise, logged as an FU; Onboarding is retired, not re-scoped. Logged in `DECISION_LOG.md` (2026-10-04, wave B-11); nothing goes in §2a.

> **2026-10-03 — WAVE A-11 (BANK + PERF, CONTROLLER A): BANK-SPLIT-1 (`#911` `ffc586c0` + `#914` `86451e1a`), trunk `86451e1a`. LIVE on deploy (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **FIVE SURFACES MOVE ON TWO AXES THE MATRIX HAS NO COLUMN FOR — "NO QUESTION REPEATS IN A SET" (Chapter Test, Full Mock, Practice Hub, Worksheet) AND FIRST-LOAD WEIGHT (Practice Hub, Chapter Test, Full Mock, Check & Improve).** Their Built / Redesigned / Desktop / Mobile cells are already ✅ and their MI cells are unaffected, so **no matrix cell flips**. Full Mock's Verified cell stays ⬜ and the others stay as recorded: the signed-in checks of this wave are owner-owed. The moves are recorded here as status lines.

### ✅ Chapter Test · Full Mock · Practice Hub · Worksheet — **THE SAME QUESTION COULD APPEAR TWICE IN ONE SET (CT 30 / 2,600, worksheets 6 / 560 seeded sets) → NEVER; 30 TRUE-DUPLICATE ROWS WITHHELD — LIVE (`#911`)**
- Set identity is `questionKey` (N1 stem + N1 sorted options); keeper past paper → authentic over AI → oldest; cross-chapter duplicates kept in each chapter *(builder-reported)*.
- Production: 10 CT papers, FM Maths and FM Science (38 q each), Practice 10 q and a 25 q worksheet — 0 repeats after `#911`; after `#914`, CT 15 q, FM 38 q, worksheet 25 q — 0 repeats *(agent-reported)*.
- Pinned by `noRepeatInSet.guard.test.ts` (`NO_REPEAT: sets=4624 repeats=0`), with a CONTROL per builder.

### ✅ FIRST-LOAD WEIGHT (not a matrix column) — Practice Hub · Chapter Test · Full Mock — **THE WHOLE BANK → ONLY THE CHAPTERS THE PAGE NEEDS — LIVE (`#914`)**
- Production, cold, signed out *(agent-reported)*: Chapter Test (triangles) JS 2.53 MB → 0.70 MB transferred, question data 1.93 MB → 188 KB (target ≤ 300 KB); Practice (triangles) 2.57 → 0.79 MB; Full Mock Maths 2.54 → 1.43 MB, 13 Maths chapter modules and 0 of 11 Science.
- While a chapter loads: Practice shows "Preparing your questions...", Worksheets "Loading questions…", CT / FM "Building your test… / mock…" — never "0 available".
- Topic matching is exact slug: Circles no longer serves Areas Related to Circles rows (Practice circles 10 / 10 circles rows, live).
- Pinned by `bankReach.guard.test.ts` (L7: Practice, CT and FM reach the loader, not the aggregator or a chapter module), `bankChapters.guard.test.ts` and one cold-cache route test per page.

### ✅ Check & Improve (row **Check & Improve**, cells already ✅) — **reCAPTCHA + APP CHECK ON PAGE LOAD → ON FIRST INTENT; PDF EXPORT AND HISTORY PANEL ON DEMAND — LIVE (`#914`)**
- Production *(agent-reported)*: JS 868 KB → 491 KB transferred; 0 reCAPTCHA requests and an empty console on load (5 / 5); the warm-up loads on answer-box focus, the file picker or "Read the question". **One real free check is owner-owed** (automation got App Check 403; the control says environmental, not a full control).

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- Tutor and Exam Simulation changed only by the route await (both redirect to login signed out; their signed-in checks are owner-owed). Me / Progress now reads a generated id index instead of the bank; its signed-in check (no bank chunk) is owner-owed. No prerendered page, `sitemap.xml` or `llms.txt` changed.

### 📋 Scope discovered? — **NO surface scope set to Settling.** The moves are inside each surface's known scope. Nine follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-03 — WAVE B-10 (CLEANUP + FRICTION, CONTROLLER B): FRICTION-FIX-1 (`#910` `94f3d4eb` + `#912` `8ff2203e`), trunk `ffc586c0` (with Controller A's `#911`, not recorded here). LIVE on deploy (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **SIX AREAS MOVE; NO §2 MATRIX CELL FLIPS.** Pricing's Verified cell stays 🟡 because the signed-in and dark-theme checks of the Basic list are owner-owed; Check & Improve's cells are already ✅; Onboarding, the upgrade modal, analytics and the retired surfaces have no row in §2. Each move is recorded below as a status line.

### ✅ Onboarding (`/app/onboarding`, no §2 row) — **"your entire study plan" / "Build My Study Plan" / "CBSE 2025-26" → "We'll pace your preparation from this." / "Start preparing" / "CBSE 2026-27: Two-Exam System" (session derived from the board-date config) — LIVE (`#912`)**
- Pinned: no `/20\d\d[-–]\d\d/` literal and no "study plan" on the page (`Onboarding.friction.test.tsx`, mutations M1, M2). Signed-in live check owner-owed. **Not reachable from sign-up** (`[FU-ONBOARDING-UNREACHABLE-FROM-SIGNUP]`).

### 🟡 Pricing — Basic list (row **Pricing**, Verified stays 🟡) — **mock row "Full mocks … not included" → "Mock papers: 1 a day signed out, 3 a day with a free account" (included), theme tokens — LIVE (`#912`)**
- Production, signed out: the line is in the prerendered HTML and the hydrated page, 0 "undefined" *(verifier-reported)*. The prerender came from the CI artifact. Light/dark and in-modal checks owner-owed (dark is test-verified only, `[FU-THEME-DARK-UNREACHABLE]`).

### ✅ Upgrade modal (no §2 row) — **one exit ("Choose Plan") → "Keep using Basic" + the Basic list under the Premium list — LIVE (`#912`)**
- Every render site needs a signed-in user, so the live check is owner-owed.

### ✅ Check & Improve — free-check panels (row **Check & Improve**, cells already ✅) — **"See plans →" on the used panel and the trial offer; the sign-up confirmation survives a reload — LIVE (`#912`)**
- Production: the seeded used panel's link is `/app/pricing` and navigates there *(verifier-reported)*. The trial offer and the reload check are signed-in, owner-owed.

### ✅ Analytics (no §2 row) — **paths redact `:email` / `:id`, kebab slugs kept — LIVE (`#912`), with a known LOW gap**
- App `page_view` hits (GA4 and Vercel) are redacted. GA4's automatic `user_engagement` hit still carries the raw landing URL from `index.html` (`[FU-INDEXHTML-PATH-PII-VERCEL-BEFORESEND]`, LOW; controller: no rollback).

### ✅ Retired surfaces (no §2 rows) — **old Dashboard, Daily Mix, Weekly Wrapped, Parent Dashboard, the study planner, old Trends, the mobile Topic Hub and the rest: unreachable → DELETED (`#910`)**
- 94 client files and the 7 mentor server modules. A no-orphans guard keeps them from coming back. The 7 signed-out regression surfaces loaded clean after both deploys *(verifier-reported)*.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- Home, Practice Hub, Topic Hub, Notes, Exam Trends and Me were regression-checked only (signed out, clean after both deploys); their content did not change. Signed-in checks owner-owed.

### 📋 Scope discovered? — **YES, recorded in §2a below; no row's Scope changes.** Onboarding is unreachable from sign-up, the dark theme is unreachable live, and analytics has a second path sender in `index.html`. None of these has a §2 row except Pricing (dark theme), whose Scope is already `Settling`. Logged in `DECISION_LOG.md` (2026-10-03, wave B-10) and as FUs.

> **2026-10-03 — WAVE B-9 (SEO, CONTROLLER B): SEO-3 (`#906` `3cf75853`), trunk `3cf75853`. LIVE on deploy (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **TWO SURFACES MOVE ON THE AXIS "WHAT A CRAWLER CAN READ AND IS TOLD ABOUT": HPQ / Predicted (now indexed and advertised) and Notes (head title).** The §2 matrix has no column for indexing, advertising or head titles, and the Built / Redesigned / Desktop / Mobile / Verified cells of both rows are already ✅, so **no matrix cell flips**; the moves are recorded here as status lines.

### ✅ HPQ / Predicted (`/app/highly-probable/10/Maths`, `/app/highly-probable/10/Science`) — **NOT INDEXED (canonical folded to the home page) → SELF-CANONICAL, OWN TITLE AND DESCRIPTION, PRERENDERED WITH 70 QUESTIONS EACH, IN `sitemap.xml` AND `llms.txt` — LIVE (`#906`)**
- Production, Googlebot UA: own S2 title, canonical = self, the D2 description; `data-hpq-question` = 70 each, 70/70 with real stem text *(controller-verified)*.
- `sitemap.xml` 60 → 62 `<loc>`; `llms.txt` +2 lines *(docs-builder-verified on `3cf75853`)*.
- Pinned by `canonicalUrl.guard.test.tsx` (S6), `sitemapUrls.guard.test.ts` (62), `staticHeads.guard.test.ts` (the 155 cap) and `llmsTxt.guard.test.ts` (arms (b) and (e)).

### ✅ Notes (content track) — **HEAD TITLE "<Topic> — Class 10 Notes" → "<Topic> — Class 10 Notes & Board Questions" — LIVE (`#906`)**
- Production: `/app/notes/real-numbers` title "Real Numbers — Class 10 Notes &amp; Board Questions | LazyTopper" *(controller-verified)*. The visible h1 is unchanged.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- No page's visible content changed. `#906` touched no `src/pages/**` file.

### 📋 Scope discovered? — **NO surface scope set to Settling.** HPQ / Predicted stays `Locked` and Notes keeps `Settling` as recorded; the moves are inside known scope. One new follow-up (`[FU-QG-BUILD-MASKS-VITEST]`, CI tooling) changes no surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-03 — WAVE A-10 (PERF + PREDICTED QUESTIONS, CONTROLLER A): BANK-LEAN-1 (`#907` `4f51da9f`), trunk `4f51da9f`. LIVE on merge (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **ONE STUDENT-FACING SURFACE MOVES IN ITS CONTENT (HPQ / Predicted) AND FIVE SURFACES MOVE ON FIRST-LOAD WEIGHT ONLY (Check & Improve, Topic Hub, Home signed in, HPQ / Predicted, Practice Hub).** The §2 matrix has no column for first-load weight or for DOM completeness, and the Built / Redesigned / Desktop / Mobile / Verified cells of these five rows are already ✅ (their MI cells are unaffected), so **no matrix cell flips**; the moves are recorded here as status lines.

### ✅ HPQ / Predicted (`/highly-probable/10/Maths`, `/highly-probable/10/Science`) — **6 / 3 QUESTIONS IN THE PAGE → ALL 70 / 70; CANONICAL REDIRECT; LAZY ANSWER CHECKER; TWO CONTENT FIXES — LIVE (`#907`)**
- **DOM completeness:** production before had Maths 6 / Science 3 cards in the page *(builder-reported)*; after, 70 / 70, with 12 of 13 chapters `hidden` *(controller-verified on production)*. Pinned by `HighlyProbableQuestions.seo.test.tsx` (`HPQ_PAGE_PIN: maths=70 science=70`).
- **Canonical redirect:** a non-canonical path redirects to `/highly-probable/10/{Maths,Science}` (3/3 on production; the canonical path unchanged) *(controller-verified)*. Before, none of these redirected *(builder-reported)*.
- **Lazy checker:** the answer checker loads on open, with "Loading checker…" shown meanwhile; a check on production graded 200 and saved to mistake history *(controller-verified)*. A failed checker chunk is not retried on Chromium / Firefox → `[FU-LAZY-RETRY-NAMED-EXPORT]`.
- **Content fixes:** `rn-hpq-4` is Section C, 3 marks; the `sci-repr-comp-01` stem no longer cites a missing diagram *(docs-builder-verified on `4f51da9f`)*.
- Not prerendered on trunk, so no prerendered body changed (P19; prerender-capture matches).

### ✅ FIRST-LOAD WEIGHT (not a matrix column) — Check & Improve · Topic Hub · Home (signed in) · HPQ / Predicted · Practice Hub — **THE ~8.6 MB QUESTION BANK NO LONGER LOADS ON FIRST LOAD — LIVE (`#907`)**
- Production, bank on first load 5/5 → 0/5; decoded bytes about 10–12 MB → about 1.2–1.9 MB, and 3.3 MB for signed-out Check & Improve (production renders the free-check page there) *(controller-verified; BEFORE builder-measured)*.
- What each page shows is unchanged: Chapter Test re-open text, signed-in Topic Hub trend and `/me` text identical before and after *(controller-verified / builder-reported)*.
- Pinned by `bankReach.guard.test.ts` (`BANK_REACH: protected=11 clean=11`), with a CONTROL that Practice, Chapter Test and Full Mock DO still reach the bank.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- Quick Practice, Chapter Test, Full Mock, Worksheet and Me / Progress keep their cells. Their code changed only by moving modules (C1 naming helpers, C3 scorecard bank lenses, C4 a lazy lookup), and the outputs checked live (the Chapter Test re-open, `/me`) are identical *(controller-verified / builder-reported)*. `sitemap.xml`, `llms.txt` and every prerendered page are unchanged (`#907` touched no `public/**` or `prerendered/**` file).

### 📋 Scope discovered? — **NO surface scope set to Settling.** HPQ / Predicted stays `Locked`: the fixes are inside its known scope. Three follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-02 — WAVE A-9 (SEO, CONTROLLER A): LLMS-1 (`#904` `08767832`), trunk `08767832`. LIVE on merge (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **ONE CRAWLER-FACING FILE MOVES, ON THE AXIS "WHAT A CRAWLER CAN ACTUALLY READ": `llms.txt`.** It is not a student surface; no student-facing page's visible content changes.

### ✅ CRAWLER FILE — `llms.txt` (`/llms.txt`, `/app/llms.txt`) — **STALE "AI TUTOR" PITCH → EXACTLY THE 60 SITEMAP PAGES WITH ACCURATE KEY FACTS — LIVE (`#904`)**
- Lists 26 chapter notes, 26 chapter pages, 5 start-here pages and 3 legal pages — set-equal to the 60 `<loc>` entries of `sitemap.xml` *(docs-builder-verified on `08767832`)*. Key facts: Maths and Science only, Check & Improve with a free first check, the 7-day trial at sign-up, no claim to know upcoming questions, not affiliated with CBSE. No "tutor", no `lazytopper.app`.
- Live: both URLs served sha256 `0888eaf344e7`, 9522 B, 200 `text/plain` at 10:34:33 IST *(controller-verified)*.
- Pinned by `llmsTxt.guard.test.ts`: every URL must be a sitemap URL, no duplicates, at least 50, no `lazytopper.app`.
- Predicted Questions, Check & Improve and Full Mock are deliberately not listed (owner ruling L4: not in the sitemap; a crawler gets the empty app shell there).

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- `#904` changed `llms.txt` and added one test; `sitemap.xml`, `robots.txt`, `vercel.json` and every prerendered page are unchanged.

### 📋 Scope discovered? — **NO surface scope set to Settling.** No follow-up is logged; nothing goes in `DECISION_LOG` §2a.

> **2026-10-02 — WAVE B-8 (STUDENT DATA + ADMIN, CONTROLLER B): ACTIVITY-DETAIL-1 (`#902` `ac2208fa`), trunk `ac2208fa`. LIVE on merge (no flag); the rollout is recorded in `CURRENT_STATE.md`.**
> ★ **ONE ADMIN-ONLY CELL MOVES (Students — the student detail) and ONE CAPABILITY grows (the first-party activity record gains `pages` + `feed`).** No student-facing page's visible content changes.

### ✅ ADMIN-ONLY SURFACE — Students (`/app/admin/students`) — student detail gains **"Pages visited" + "Activity"** — **LIVE (`#902`)**
- The detail shows a "Pages visited" table and an "Activity" timeline in IST, in plain words. A B-7-shaped day (before the rollout) shows "— (not recorded)" *(builder-reported; tested and screenshotted)*.
- Production chunk `StudentsAdminPage-RvaW9EDG.js` carries "Pages visited" and "(not recorded)" *(builder-reported)*. `GET /api/admin/students` → 401 without a token on www *(controller-verified)*.
- ⚠ The owner's admin view of a student detail is still owed. Response size → `[FU-ACTIVITY-DETAIL-ADMIN-SIZE]`.
- Not a student surface: no student can reach it.

### ✅ CAPABILITY (not a surface) — FIRST-PARTY ACTIVITY RECORD gains `pages` + `feed` — **LIVE (`#902`)**
- Per signed-in student per IST day: a `pages` count over a fixed 145-name allowlist (keys `/`→`~`) and an ordered `feed` of `{t,k,n}`, capped at 300 a day on the server.
- The same `activityDays` / `expireAt` TTL; export + erasure cover the new fields with no change. The allowlist, not `normalisePath`, is the privacy boundary.
- Legacy topic aliases record as `<prefix>/other` → `[FU-ACTIVITY-DETAIL-TOPIC-ALIASES]`. The export's "holds" description → `[FU-ACTIVITY-DETAIL-MAP-HOLDS]` (owner choice).

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- No student-facing page changed; www smoke: 8 routes, sizes == baseline *(controller-verified)*.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Three new follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a student surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-02 — WAVE B-7 (STUDENT DATA + ADMIN, CONTROLLER B): STUDENT-ACTIVITY-1 (`#893` `441a9274`) + STUDENT-ACTIVITY-1B (`#897` `8c718fcc`) + ADMIN-STUDENTS-1 (`#896` `a9ae2efc`), trunk `a9ae2efc`. LIVE on merge (no flag); rollouts recorded in `CURRENT_STATE.md`.**
> ★ **ONE STUDENT-FACING CELL MOVES (the Privacy Policy), ONE ADMIN-ONLY SURFACE IS ADDED (Students), and ONE CAPABILITY is added (a first-party activity record, not a surface; recorded the way GA4-1 was).** No other page's visible content changes.

### ✅ Privacy policy (`/legal/privacy`) — first-party activity record disclosure — **LIVE (`#893`)**
- The sentence: "We keep a record of which parts of LazyTopper you use and when (for example, answer checks and practice sessions), to support you and improve the product. It contains no answers or questions, is visible only to the LazyTopper team, is kept for 90 days, and is deleted with your account."
- The prerendered page, `lastmod.json` and `sitemap.xml` were committed from the PR's own CI artifact (owner D8/D11). The canary and www `/legal/privacy` grew by +293 bytes, the sentence ×1 *(controller-verified)*.
- ⚠ "Last updated: April 2026" was still not bumped → `[FU-PRIVACY-LAST-UPDATED]` (with `[FU-GA4-PRIVACY-LAST-UPDATED]`).

### ✅ NEW ADMIN-ONLY SURFACE — Students (`/app/admin/students`) — **LIVE (`#896`); loads for the owner (D33)**
- It is read-only and sits behind the shared `ADMIN_FIREBASE_UIDS` gate. No token → 401, a non-admin → 403 and "Not authorised" on desktop and mobile, proven in production *(builder-reported)*.
- The list is newest-first and paged at 50, with filters, summary cards, a masked email with a per-row reveal, and coverage labels ("—", never 0, before the data existed). The detail is a day timeline from six existing collections. It shows names and counts only.
- ⚠ The owner's list and detail checks are still owed (step 3 of `report-admin-students-1-2026-10-02.md`). Scale caps → `[FU-ADMIN-STUDENTS-SCALE]`.
- Not a student surface: no student can reach it.

### ✅ NEW CAPABILITY (not a surface) — FIRST-PARTY ACTIVITY RECORD — **LIVE (`#893`, `#897`)**
- For signed-in students only, section and action names are counted per IST day in `activityLog/{uid}/activityDays/{day}`. It is written only by the server, has a 90-day `expireAt`, and is exported and erased with the account.
- GA4 and Vercel calls are unchanged. A signed-out visitor sends nothing.
- ⚠ The Firestore TTL policy is an owner step.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- No other page's text changed; the only prerendered body that changed is `legal/privacy.html`.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Seven new follow-ups and one re-note are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a student surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-02 — WAVE DEPS (OPS, CONTROLLER A): DEPS-SEC-1 (`#898` `59a93989`). Dependencies and Dependabot config only.**
> **NO SURFACE MOVES.** `#898` patches three libraries (the PDF sanitizer, gRPC and undici) and changes the Dependabot schedule. No student-facing surface changed; canary and www smoke tests returned identical page sizes.
> 📋 Scope discovered? — **NO surface scope set to Settling.** Four follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-01 — WAVE A-8 (OPS, CONTROLLER A): AGENTS-MD-2 (`#894` `abb7c055`), trunk `abb7c055`. Docs/config/test only.**
> **NO SURFACE MOVES.** `#894` corrects two protected paths in `CLAUDE.md` §4 / `AGENTS.md`, git-ignores `.env` files repo-wide and extends a guard test. No student-facing surface changed.
> 📋 Scope discovered? — **NO surface scope set to Settling.** Two follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`, and two A-7 follow-ups are closed; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-01 — WAVE A-7 (OPS, CONTROLLER A): AGENTS-MD-1 (`#891` `640eb4cb`), trunk `640eb4cb`. Docs/config/test only.**
> **NO SURFACE MOVES.** `#891` adds a repo-root `AGENTS.md` for contractors, corrects two `CLAUDE.md` §5 lines and adds a guard test; no student-facing surface changed.
> 📋 Scope discovered? — **NO surface scope set to Settling.** Four follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-01 — WAVE B-6 (MONEY, CONTROLLER B): TRIAL-ON-SIGNUP-1 (`#887` `1229d465`) + TRIAL-ON-SIGNUP-1b (`#889` `5eeaf916`), trunk `5eeaf916`. LIVE on merge (no flag); rollouts recorded in `CURRENT_STATE.md`.**
> ★ **FOUR STATUS LINES MOVE: sign-up starts the trial; the C&I free-check return shows a confirmation for a new account; every Premium lock lists what stays free on Basic; every trial line says what happens after the trial.** These lines supersede the Login door, Check & Improve free check, RequirePremium and trial-copy points below (including the wave C-2 lines) on these points only; those rows stand as written.

### ✅ Sign-up (every new-account door: Google popup, email create, phone OTP) — **STARTS THE 7-DAY TRIAL, ONCE (`#887`).**
- A brand-new account gets its trial at creation through the existing `activateTrial`; logins, reloads and existing accounts start nothing; `trial_start` fires only on a real start. Preview (b) email sign-up and (d) existing-account login PASS; production email sign-up PASS *(builder-reported)*.
- ⚠ The Google leg is owner-owed (`[FU-TRIAL-ON-SIGNUP-A-GOOGLE-LIVE]`). Verified cells are not re-claimed.

### ✅ Check & Improve — free-check return, signed in — **NEW ACCOUNT: OFFER → "YOUR 7-DAY TRIAL IS ON" CONFIRMATION (`#887`), WITH "SEE PLANS →" (`#889`).**
- A new account whose trial this session started sees "Your 7-day trial is on ✅", "Ends <date>" from the stored trial start, the after-trial line, "Check my next answer" back to the page, and "See plans →". An existing account keeps the offer; its "Maybe later" now goes Home instead of the Premium lock.
- ⚠ **Live PARTIAL:** production App Check refuses the headless free check, so the confirmation itself is owner-owed in a real browser (`[FU-TRIAL-ON-SIGNUP-C-CANARY]`); it is render-tested and screenshotted *(builder-reported)*.

### ✅ Premium locks (`RequirePremium`: Check & Improve, Tutor, Exam Simulation, Weak Area, Chapter Hub, Worksheet marking) — **LIST WHAT STAYS FREE ON BASIC (`#887`).**
- "Free on Basic:" plus the included rows of the same list Pricing renders (moved verbatim to `components/pricing/BasicFreeList.tsx`; Pricing's wording and signed-out render unchanged). ⚠ In the dark theme the list renders as a light card (`[FU-BASIC-LIST-DARK-THEME]`).

### ✅ Trial copy (free-check used panel and offer, T2 confirmation, Login sign-in strip desktop + mobile, Premium lock, Home tutor card) — **SAYS WHAT HAPPENS AFTER THE TRIAL (`#889`).**
- "Try Premium free for 7 days — no card needed. After that, keep free Basic or upgrade to Premium at ₹599 for a month." (short form on the lock and Home card: "then free Basic, or Premium at ₹599 for a month."), from one constant that imports `MONTHLY_INLINE`. "upgrade anytime" / "No card needed" are gone from student copy; the live chunk has 0 of each *(controller-verified)*.
- ⚠ Live: the sign-in strip PASS on the preview (desktop + mobile); the lock and Home card were not reachable live (email verification; and since `#887` no new account sees the lock's never-trialled fragment) — harness screenshots *(builder-reported)*. The free-check used panel and offer have the line but no "See plans →" link (`[FU-TRIAL-WORDING-SEE-PLANS-FREECHECK]`).

### 📋 Scope discovered? — **NO surface scope set to Settling.** Eight follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-10-01 — WAVE C-2 (CONTROLLER C): FUNNEL-EVENTS-1 (`#885` `97f48dcb`) + SIGNUP-NUDGE-1 (`#886` `5f021139`), trunk `5f021139`. Both LIVE at 100% and proven by owner private-window runs on www.**
> ★ **TWO STATUS LINES MOVE on Check & Improve's free check: the used block, and the free result.** One analytics capability is added (not a surface). These lines supersede the Check & Improve free-check rows below on these points only; those rows stand as written.

### ✅ Check & Improve (`/check-improve`) — free check, the "used" block — **SHOWS WHAT THE STUDENT GOT, THEN ASKS FOR SIGN-UP (`#886`) — LIVE, owner-verified**
- "Your free check is done ✅", then the local result ("<score>/<max> marks" + up to 3 "<Tag> ×<n>" chips, grouped Knowledge gap / Careless — D10) or "Your answer was checked like a CBSE examiner." when nothing is waiting; the body; the trial line; the existing **Sign up free** link and intent. No "Practice CBQs free" link (D11).
- Owner run #2 on www: headline, 3/5 marks, body, trial line, Sign up free, no practice link; no chips (no tagged mistakes) *(owner-verified)*.
- ⚠ The trial line is SUPERSEDED BY wave B-6 (D15) — the cell's copy will change there; not a C-2 defect.

### ✅ Check & Improve (`/check-improve`) — free check, the result — **A SUMMARY BAR WITH "SIGN UP FREE TO KEEP THIS" AT THE TOP (`#886`) — LIVE, owner-verified**
- In BOTH free result views, single question and whole paper (D9). Never in paid mode; the bottom save prompt is unchanged; the summary reads only the local pending result.
- Owner run #2 on www: the green summary bar at the top of the free result *(owner-verified)*.

### ✅ NEW CAPABILITY (not a surface) — CHECK & IMPROVE FUNNEL EVENTS — **`check_question_read` / `check_answer_added` / `check_graded`, NAMES ONLY (`#885`) — LIVE, owner-verified (signed out)**
- Once per question attempt, via the existing redacted `trackNamedEvent` (Vercel + GA4). Direct visits only; the tutor overlay sends none. Students see no change.
- Owner run on www: `page_view`, then exactly one of each, in order *(owner-verified)*. The signed-in live check is OWNER-OWED.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The paid Check & Improve flow, grading, App Check, quota and the sign-in flow are unchanged.

### 📋 Scope discovered? — **NO surface scope set to Settling.** D9 (two result views, not one) corrects the spec's wording inside the same surface; it does not change the surface's scope. Six follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; nothing goes in `DECISION_LOG` §2a.

> **2026-09-29 — WAVE B-5 (MONEY, CONTROLLER B): TRIAL-CTA-1 (`#883` `12b8a985`), trunk `12b8a985`. LIVE on merge (no flag); rollout recorded in `CURRENT_STATE.md`.**
> ★ **TWO STATUS LINES MOVE: Pricing's Premium trial CTA now starts the trial, and Login honours the trial intent.** These lines supersede the Pricing and Login rows below on the trial-CTA point only; those rows stand as written.

### ✅ Pricing (`/pricing`) — the Premium card's "Start 7-day trial" — **STARTS THE TRIAL (`#883`).**
- Signed out: the same label and element (the prerendered signed-out `/pricing` is unchanged — prerender-capture "committed artifact matches a fresh capture") and the intent is kept through sign-in.
- Signed in and eligible: one click calls the existing `startTrial()` once and shows the end date. Trial active, trial used and premium show honest messages instead of a button. Preview live cases (b) and (c) PASS *(subagent-reported)*.

### ✅ Login — the trial intent (`reason=start-trial`) — **HONOURED ONCE AFTER A SUCCESSFUL SIGN-IN OR SIGN-UP (`#883`).**
- At the single successful-auth exit (Google, email sign-in / sign-up, phone, the `/sign-up` door, the post-verify re-run), the door waits for subscription hydration, starts the trial once if eligible, then replace-navigates to the safe redirect; a refresh or back-navigation cannot start it twice. MobileHome's existing "Start free" chip now ends in a started trial through this step.
- ⚠ **Live case (a) is PARTIAL** (the email-verification gate cannot be passed with a test address); the owner finishes it with a real inbox. Verified cells are not re-claimed.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- RequirePremium's trial button and the C&I free-check offer keep their behaviour for eligible students; they gain only the hydration guard and the `trial_start` event. `trial_start` is a new analytics event, not a surface.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Four follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope. Nothing goes in `DECISION_LOG` §2a.

> **2026-09-29 — WAVE A-6 (CONTROLLER A): TEST-CLOCK-2 (`#881` `605f98c0`), trunk `605f98c0`. CI only; it moves NO student-facing surface.**
> No surface cell changes. No scope was discovered; nothing goes in `DECISION_LOG` §2a. (CI now also runs every PR's vitest + ops matrix at 00:15 IST on 15 Feb 2030; see `CURRENT_STATE.md`.)

> **2026-09-29 — WAVE C-1 (CONTROLLER C): GA4-1 (`#879` `6d61a6e1`), trunk `6d61a6e1`. Rolled out ALONE; LIVE at 100%.**
> ★ **ONE SURFACE CELL MOVES LIVE: the Privacy Policy.** Every page's head gains the GA4 tag, a new capability rather than a surface cell (as ANALYTICS-1 was recorded). No page's visible content changes.

### ✅ Privacy policy (`/legal/privacy`) — Google Analytics + Google Ads disclosure — **LIVE (`#879`)**
- The ruling-2 sentence follows P8's list: "We use Google Analytics and Google Ads to understand how LazyTopper is used, to measure our advertising, and to show our ads to people who have visited. It uses cookies. We remove private links from the page addresses it receives."
- The prerendered page was regenerated from the PR's own CI artifact.
- ⚠ "Last updated: April 2026" was not bumped → `[FU-GA4-PRIVACY-LAST-UPDATED]`.

### ✅ NEW CAPABILITY (not a surface) — GA4 FOR AD CONVERSIONS — **VERCEL COOKIELESS COUNTS ONLY → + GA4 (`G-1T8Q12H4RQ`), REDACTED**
- Every page's head (the SPA shell and every prerendered page, e.g. `/app/notes/trigonometry`) carries the snippet. It is absent on `/u/` hand-off links and in automated contexts.
- Production smoke on canary and www: redacted `page_view` (`gclid` / `utm_*` kept, other params dropped); `/app/u/test` sends 0 Google requests; no ErrorBoundary *(subagent-reported)*.
- It sets cookies (`_ga`, `_ga_1T8Q12H4RQ`) and, by owner ruling 2, sends Signals / remarketing hits. This is recorded as a capability because it changes what the owner and Google Ads can see, not what a student sees.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The Vercel analytics call is byte-for-byte unchanged. `/u/` hand-off links load no Google tag. No other page's text changed (the only prerendered body that changed is `legal/privacy.html`).

### 📋 Scope discovered? — **NO surface scope set to Settling.**
- The DPDP data-map gap (`[FU-GA4-DATAMAP-ENTRY]`) and the controller's DPDP risk note (legal review before ads) are compliance follow-ups on a capability, not scope on a surface. Nothing goes in `DECISION_LOG` §2a.

> **2026-09-29 — WAVE A-5 (CONTROLLER A): TEST-CLOCK-SWEEP (`#877` `d049a4f9`), trunk `d049a4f9`. Test and CI only; it moves NO student-facing surface.**
> No surface cell changes. No scope was discovered; nothing goes in `DECISION_LOG` §2a. (CI now also runs every PR's vitest + ops matrix at a 2030 clock; see `CURRENT_STATE.md`.)

> **2026-09-28 — WAVE A-4 (CONTROLLER A): PERF-CLS-3 (`#873` `7be9bdd5`), trunk `7be9bdd5`. PERF-CLS-2 (`#871`) CLOSED under C3; it moves nothing.**
> ★ **THE LANDING NO LONGER JUMPS ON FIRST LOAD ON ANDROID.** This line supersedes, on status only, the WAVE A-3 (FINAL) line "Landing (`/`, `/app/`) — font-swap shift on Android" below; that line stands as written.

### ✅ Landing (`/`, `/app/`) — font-swap shift on Android (devices without Georgia / Arial) — **LIVE (`#873`, rolled out ALONE).**
- The serif headings are sized in `em`, not `ch`. On www, 10 × `/app/` + 10 × the bare domain per font environment *(subagent-reported)*:
  - Android-like: max 0.0053 (was 0.0700 / 0.0642)
  - Windows-like: 0
  - landing-absent 0 ms and final `/app/` ×40
- Screenshots after fonts load are identical to www at 375 / 1280.
- **Owner live-verify owed** on a real Android phone.
- No scope was discovered; nothing goes in `DECISION_LOG` §2a.

> **2026-09-28 — WAVE A-3 (CONTROLLER A) FINAL: ROOTENTRY-1 (`#867` `7b94ae00`) + SEARCHPING-3 (`#869` `069dfdeb`), trunk `069dfdeb`. PERF-CLS-2 (`#871`) is STOPPED (draft) and moves nothing. SEARCHPING-3 is not a student surface.**
> ★ **A SIGNED-OUT VISITOR'S FIRST LOAD NO LONGER BLANKS OR BOUNCES TO `/welcome`. The landing still shifts on first load on Android (~0.064): `#859`'s font-swap result holds only in a Windows-like font environment (the CORRECTION in `CURRENT_STATE.md`).** These lines supersede the WAVE A-3 (CONTINUED) "Landing — font-swap shift" and "Landing / root entry" lines below on status only; those lines stand as written.

### ✅ Landing / root entry (`RootEntry` in `App.tsx`; `/app/` and the bare domain) — **LIVE (`#867`, rolled out ALONE).**
- While auth loads, and once it resolves signed-out, `RootEntry` renders the landing (never `null`). Signed-out mobile stays on `/`, and the BottomNav is hidden at `/` (owner grant `App.tsx:340`).
- On www, 10 × `/app/` + 10 × `https://lazytopper.com`: landing-absent 0 ms ×20, final `/app/` ×20, BottomNav 0 ×20. Before the fix: blank for 1159–1666 ms, final `/app/welcome` *(subagent-reported)*.
- The signed-in path (phone → `/browse`) is only unit-tested — **owner live-verify owed**.
### ⬜ Landing (`/`, `/app/`) — font-swap shift on Android (devices without Georgia / Arial) — **UNCHANGED ON PRODUCTION; PERF-CLS-2 (`#871`) STOPPED.**
- In an Android-like font environment, www reads CLS 0.0638 on every run: a 45 px shift as the h1 re-wraps *(subagent-reported)*.
- The granted Noto Serif / Roboto faces made it worse (~0.1195). The cause is the `ch`-sized serif headings (`Welcome.tsx` 271 / 284 / 306 / 312) → owner decision (`[FU-LANDING-CH-MAXWIDTH-PRIMARY-SEGMENT]`).
- Windows-like environments read ≤ 0.0005, but they are exposed to the same mechanism under another font arrival order.

### ⬜ NO OTHER MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- SEARCHPING-3 changes when search engines (now including Google Search Console) are told about pages, not any page. `/welcome` still routes; its content is unchanged.
- Verified cells are not re-claimed: ROOTENTRY-1's signed-in path was not live-verified by the owner.

### 📋 Scope discovered? — **NO surface scope set to Settling.**
- PERF-CLS-2 is a new lane on an existing surface (the Landing row), ordered by the owner's Q2 ruling.
- The `ch`-heading cause is a finding on that lane that needs lines outside its grant — an owner decision (`[FU-LANDING-CH-MAXWIDTH-PRIMARY-SEGMENT]`), not new surface scope.
- The Android font defect was already logged (`[FU-ANDROID-NO-GEORGIA-ARIAL]`, `#862`); only its severity was corrected.
- `[FU-PROD-VERCEL-CHALLENGE-403]` is a platform setting, not a surface.

> **2026-09-28 — WAVE B-4 (MONEY, CONTROLLER B): FAIR-USE-3 (`#866` `b6da0c6f`), trunk `7b94ae00`.**
> ★ **STILL DARK: nothing a student sees changes until `FAIR_USE_ENFORCE=1`.** These status lines supersede the WAVE B-3 "Fair use — paper passes" and "Fair use — limits UI" lines below on status only; those lines stand as written.

### ⬜ Fair use — paper passes (Chapter Test, Full Mock, Worksheet grading) — **SERVER-ISSUED, LAZY REFUND + TRANSACTIONAL MINT, DARK.** A trial paper allowance is computed from the ledger's `paperPasses` map: a pass counts only while < 24 h old or once graded (`gradedAtMs` on the paper grade's 2xx); the mint's read-decide-write runs in one Firestore transaction *(subagent-reported)*. `FAIR_USE_PAPER_SECRET` is now set, so minting is live and counts are recorded; nothing is refused until `FAIR_USE_ENFORCE=1`. Passes minted before `#866` count via their counters (`[FU-FAIR-USE-LEGACY-PASS-NO-LAZY-REFUND]`).
### ⬜ Fair use — limits UI — **LIMIT COPY IS SERVER-SOURCED; BUILT, DARK UNTIL `FAIR_USE_ENFORCE=1`.** Every fair-use sentence takes its number from `/api/usage/me` `trial.limits`; a missing limit omits the number *(subagent-reported)*. Supersedes the B-3 line's hard-coded-5 caveat (`[FU-FAIR-USE-UI-LIMIT-NUMBER]` closed).
### ⬜ Fair use — SolutionChecker limit panel (Topic Hub / HPQ per-question checks) — **BUILT, DARK UNTIL `FAIR_USE_ENFORCE=1`.** On a `FairUseLimitError` when enforced, SolutionChecker renders `FairUseLimitPanel`; every other error path is byte-identical *(subagent-reported)*. Supersedes the B-3 line's "SolutionChecker shows the generic error" caveat (`[FU-FAIR-USE-SOLUTIONCHECKER-PANEL]` closed).

### ⬜ NO MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The §2 matrix has no fair-use row, and nothing a student sees changed: every FAIR-USE-3 change is either server-side counting (dark — nothing refused) or UI that renders only with `/api/usage/me` `enforced: true`. The Check & Improve, Quick Practice, Chapter Test, Full Mock, Worksheet, Topic Hub, HPQ and Me / Progress rows therefore keep their cells. Verified cells are not re-claimed: the enforced panels have not been seen live.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Three follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none changes a surface's scope.

> **2026-09-28 — WAVE A-3 (CONTROLLER A) CONTINUED: PHASE2-DATE-1 (`#863` `ae52a5ad`) + PERF-CLS-1 (`#859` `0e2af785`), trunk `b6da0c6f`; ROOTENTRY-1 (`#867`, draft) is STOPPED and moves nothing; SEARCHPING-2 (`#857`) + 2b (`#865`) are not student surfaces.**
> ★ **THE LANDING TEXT NO LONGER SHIFTS WHEN FONTS ARRIVE, AND `/onboarding` STOPS SHOWING A PAST PHASE-2 DATE. The first-load blank at the root entry remains (pending `#867`).** These lines supersede the WAVE A-3 "Board date" line below on the phase-2 point only; that line otherwise stands as written.

### ✅ Landing (`/`, `/app/`, the bare domain) — font-swap shift — **LIVE (`#859`, rolled out ALONE).** Metric-matched `Fraunces Fallback` / `Inter Fallback` faces, the Fraunces `@import` removed, and the hero sub-line's `max-width` 31ch → 19.56em (font-independent). On www: 375 → H 2027, 1280 → H 1989, 32 element rects identical to pre-merge production; the builder's slow-4G harness read CLS 0 × 10 (baseline median 0.0982) *(subagent-reported)*. That CLS result stands; it cannot see the separate first-load blank on the next line.
### ⬜ Landing / root entry (`RootEntry` in `App.tsx`) — first-load blank + mobile redirect to `/welcome` — **UNCHANGED ON PRODUCTION; FIX BUILT, STOPPED (`#867` draft).** Production today: the landing is absent from `#root` for 1159–1666 ms on every run, and mobile ends on `/app/welcome` *(subagent-reported)*. `#867` renders the landing while auth loads (preview: landing-absent 0 ms, CLS 0, final URL `/app/`), but signed-out mobile on `/` would show the 5-tab BottomNav over the landing; hiding it needs `App.tsx:340` → owner (`[FU-ROOTENTRY-BOTTOMNAV-AT-ROOT]`).
### ✅ `/onboarding` — board and phase dates — **LIVE (`#863`).** Phase 2 shows 15 May 2027 (was 15 May 2026, past) with "(expected)"; the Phase 1 row follows the fetched date and its source ("(expected)" only when predicted); the headline was already labelled *(subagent-reported)*. `/onboarding` is still reachable only by direct URL (see the Login row). Signed-in live-verify owed.

### ⬜ NO OTHER MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- `#863` also labels the retired SprintDashboard (not rendered). Pricing ("(Feb 2027)", month-only) and `/cbse/class-10` (month windows) are unchanged by ruling 5. SEARCHPING-2 / 2b change when search engines are told about pages, not any page.
- Verified cells are not re-claimed: the signed-in `/onboarding` path was not live-verified by the owner. ROOTENTRY-1 is not merged, so the Landing row's root-entry behaviour is unchanged.

### 📋 Scope discovered? — **NO surface scope set to Settling.** ROOTENTRY-1 is a new lane on an existing surface (the Landing row), added by the owner's addendum, not discovered scope; the BottomNav-at-`/` finding is an owner decision on that lane (`[FU-ROOTENTRY-BOTTOMNAV-AT-ROOT]`). Seven new follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

> **2026-09-28 — WAVE B-3 (MONEY, CONTROLLER B): PAYCOPY-1 (`#858` `42733aa6`) + FAIR-USE-2 (`#860` `cfe88001`) + FAIR-USE-UI-1 (`#861` `4dd175d9`), trunk `4dd175d9`.**
> ★ **BUILT AND DARK: the fair-use surfaces exist but render nothing until `FAIR_USE_ENFORCE=1`; the payments-on pricing copy exists but renders nothing until `VITE_PAYMENTS_ENABLED=1`.** These status lines supersede the WAVE B-2 "Fair use" and "Pricing" lines below on status only; those lines stand as written.

### ⬜ Fair use — paper passes (Chapter Test, Full Mock, Worksheet grading) — **SERVER-ISSUED, DARK.** A paper counts as one allowance only with a server-minted HMAC pass (`POST /api/usage/paper`); without one, the grade is counted per question. Nothing is refused until `FAIR_USE_ENFORCE=1`, and with `FAIR_USE_PAPER_SECRET` unset the mint answers 503 and every paper is counted per question (`[FU-FAIR-USE-DARK-COUNTS-PAPERS-PER-QUESTION]`) *(subagent-reported)*. Supersedes the B-2 line's "surface header" basis.
### ⬜ Fair use — limits UI (limit panel on the grading surfaces · "mark the first R" confirm · paper-start block · usage card on Me / Progress) — **BUILT, DARK UNTIL `FAIR_USE_ENFORCE=1`.** Renders only when `/api/usage/me` says `enforced: true`; with it false, the endpoint failing, or signed out, every page is as before (signed-out preview: zero usage calls, zero fair-use nodes) *(subagent-reported)*. Signed-in page-level screenshots are OWED (`[FU-FAIR-USE-UI-PREVIEW-SHOTS]`); SolutionChecker (Topic Hub / HPQ) shows the generic error, not the panel (`[FU-FAIR-USE-SOLUTIONCHECKER-PANEL]`).
### ⬜ Pricing (`/pricing`) — payments-on copy — **BUILT, DARK.** The subtitle, the "Can I pay here?" FAQ and the fine print switch to the Razorpay wording only with `VITE_PAYMENTS_ENABLED` on; off (production today) they and the prerendered page are byte-identical *(subagent-reported)*. `[FU-PRICING-COPY-WHEN-PAYMENTS-ON]` is closed; the RAZORPAY-1 owner test is still owed before production payments.

### ⬜ NO MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The §2 matrix has no fair-use or payments row, and nothing a student sees changed: every FAIR-USE-UI-1 piece is dark until `FAIR_USE_ENFORCE=1`, and the PAYCOPY-1 strings are dark until `VITE_PAYMENTS_ENABLED=1`. The Check & Improve, Quick Practice, Chapter Test, Full Mock, Worksheet, Me / Progress and Pricing rows therefore keep their cells. Verified cells are not re-claimed: the enforced panels were never seen signed in on a real page.
- FAIR-USE-2 changes how the server counts grades (dark), not any surface's content or status.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Eight follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`. `[FU-FAIR-USE-SOLUTIONCHECKER-PANEL]` is a grading surface (SolutionChecker on Topic Hub / HPQ) that FAIR-USE-UI-1's spec did not list; it must be fixed before enforcement, but this wave does not change the Topic Hub or HPQ Scope cells.

> **2026-09-28 — WAVE A-3 (CONTROLLER A): BOARD-DATE-1 (`#856` `15ae5047`), trunk `cfe88001`. SEARCHPING-2 (`#857`) and PERF-CLS-1 (`#859`) are NOT merged and move nothing.**
> ★ **A VALUE CORRECTION, NOT A STATUS CHANGE: every board-date reader now shows the same predicted date, 17 Feb 2027.**

### ✅ Board date (landing countdown · pricing · dashboard · onboarding · `/api/cbse-exam-date`) — **CONSISTENT, LIVE.** The server fallback moved 15 Feb (class 12: 16 Feb) → 17 Feb; `cbseDates.ts` stopped hard-coding 2026 and reads the client predictor. The landing countdown and pricing already used the client predictor (day 17), so their shown date does not change; the SprintDashboard and onboarding reads and the API now agree with them *(subagent-reported; production API answer on www builder-reported)*. Checked on trunk `cfe88001` by the docs builder: `Welcome.tsx`, `PricingPage.tsx` and `config/pricing.ts` import `predictCbseExamDate` directly; only `SprintDashboard.tsx` and `Onboarding.tsx` import `cbseDates`. The phase-2 date is still last year's — `[FU-PHASE2-DATE-STALE]`.

### ⬜ NO MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- `#856` corrected a value that several surfaces read; it did not change any surface's layout, reachability or status. The Landing, Pricing and Home rows keep their cells. `/onboarding` stays inert on disk (see the Login row). Verified cells are not re-claimed: the client-rendered countdown text was not read on production *(subagent-reported)*.
- SEARCHPING-2 (search-engine pings) is not a student surface. PERF-CLS-1 would change the Landing row's rendering, but it is not merged.

### 📋 Scope discovered? — **NO.** No surface's Scope is set to Settling by this wave. Eleven follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.

> **2026-09-27 — WAVE B-2 (MONEY): FAIR-USE-1 (`#852` `4984655e`) + RAZORPAY-1 (`#853` `fecbbe08`), trunk `fecbbe08`.**
> ★ **SERVER-FIRST, AND DARK EXCEPT ONE LINE: fair limits are metered but not enforced; payments are built but switched off; paying students are never shed (live).**

### ⬜ Pricing (`/pricing`) + payments — **BUILT, DARK.** `PassCheckout` mounts in the P7 block only when `VITE_PAYMENTS_ENABLED` is on; with it off the page is unchanged (the manual-activation paragraph renders, no buy button — `PassCheckout` flag-off tests) *(subagent-reported)*. `/api/pay/order`, `/api/pay/verify`, `/api/pay/webhook` answer 404 without `PAYMENTS_ENABLED`. Owner test owed (Razorpay test mode, Preview only); `[FU-PRICING-COPY-WHEN-PAYMENTS-ON]` before production.
### ⬜ Fair use (grading on Check & Improve, Quick Practice, Chapter Test, Full Mock, Worksheet) — **METERED, DARK.** Every grading request is counted per student; nothing is refused until `FAIR_USE_ENFORCE=1`. `GET /api/usage/me` exists; no surface shows it yet (FAIR-USE-2).
### ✅ Premium never shed — **LIVE.** Paying students are exempt from the 80% global vision shed; only the hard ceiling refuses them. The one student-facing change without a switch (spec-ruled).

### ⬜ NO MATRIX CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The §2 matrix has a **Pricing** row but no payments or fair-use row. Payments are dark, so nothing a student sees on `/pricing` changed; the Pricing row's cells stay as they are (Verified 🟡).
- Fair use is metered but unseen and unenforced, so no grading surface's cells move. Premium-never-shed changes server behaviour under load, not any surface's content or status.

### 📋 Scope discovered? — **NO surface scope set to Settling.** Eight follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`. `[FU-PRICING-COPY-WHEN-PAYMENTS-ON]` is copy on the Pricing surface that must move before production payments; this wave does not change Pricing's Scope cell.

> **2026-09-27 — WAVE A-2 (REACH & POLISH): HUB-REVERT-1 (`#848` `1cad7818`) + FREECHECK-2 (`#849` `f2f01b97`) + BUGFIX-1 (`#850` `754d5af3`), trunk `754d5af3`.**
> ★ **CONTENT AND BEHAVIOUR ON TRACKED SURFACES; NO STATUS CELL FLIPS.**

### ✅ Topic Hub (`/topic-hub/*`) — **"Chapter at a glance" REMOVED (SEO-HUB-1 H1 reversed); concept spine is the first content again** — LIVE (prod check PASS). Supersedes the A-1 line below.
### ✅ Check & Improve free check (`/check-improve`, signed out) — **claimable only in the producing tab; offline/failed save states; the redirect survives a Pricing detour; sign-in copy on grading errors** — LIVE (prod smoke 13/13; owner live-verify owed: Pricing-detour save, offline save on a phone)
### ✅ Pricing + sign-in OfferStrip — **links carry and pass back `redirect`** — LIVE
### ✅ Practice — **"Try again" re-grades after a failed batch grading; the retry's record is saved; sign-in copy** — LIVE (owner live-verify owed: fail → retry → record written)
### ✅ HPQ + Tutor — **sign-in copy on HPQ solutions; tutor 402 never shows `premium_required`** — LIVE

### ⬜ NO STATUS CELL MOVES — stated plainly, per `CLAUDE.md` §10
- Every change above is on surfaces already tracked; no Scope/Built/Verified cell flips.

### 📋 Scope discovered? — **YES, resolved in-lane; logged in `DECISION_LOG`.** BUGFIX-1 needed `quickPracticeSessionService.ts` (owner ruling (a)). No surface is set to Settling.


> **2026-09-27 — WAVE A-1 (REACH & POLISH): SEO-FRESH-1 (`#844` `0a4895b7`) + SEO-HUB-1 (`#845` `e6349799`) + COPY-2 (`#846` `bdc3371d`), trunk `bdc3371d`.**
> ★ **WHAT SEARCH ENGINES AND SIGNED-OUT READERS SEE CHANGED; NO STATUS CELL FLIPS.**

### ✅ Landing (`/`) — **prerendered: the `<h1>` and CTAs are in the static HTML; the SPA fallback is a clean noindexed `/app/__shell.html`** — LIVE (prod smoke PASS)
### ✅ Topic Hub (`/topic-hub/*`) — **"Chapter at a glance" at the top of all 26 hubs; 3,369–6,840 visible chars each** — LIVE (owner live-verify owed, desktop + mobile)
### ✅ Pricing (`/pricing`) — **founding chip + lock note render only while `FOUNDING_OFFER_OPEN`** — LIVE
### ✅ Sign-in OfferStrip — **the repeated lock-promise note is gone** — LIVE
### ✅ Legal — terms — **heading "Passes & Payment"; search description says passes** — LIVE (closes the "Subscription & Payment" item left open by PRICING-TB-1)
### ✅ Account menus (desktop + mobile) + legal-links rows — **"Manage your pass"; "Cancellation & Refunds"** — LIVE

### ⬜ NO STATUS CELL MOVES — stated plainly, per `CLAUDE.md` §10
- Every change above is content on surfaces already tracked; no surface's Scope/Built/Verified cell flips. Topic Hub's content moved, but its owner live-verify of the new overview is still owed.

### 📋 Scope discovered? — **YES, resolved in-lane; logged in `DECISION_LOG`.** SEO-FRESH-1's root capture needed `vercel.json` + `applyPrerendered.ts` (OR-A1-1) and forced edits beyond its §1 lines (OR-A1-4); `/check-improve` was DECIDED out of the sitemap (OR-A1-2). None sets a surface to Settling.


> **2026-09-27 — WAVE B-1 (MONEY): STORED-RATE-1 (`#841` `ceb93c81`) + METER-1 (`#842` `91d7d1a8`), trunk `91d7d1a8`.**
> ★ **SERVER AND RULES ONLY: a pass is stored and priced by the server, and every paid AI call's cost is recorded per student.** No UI changed in either lane.

### ⬜ NO SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
- STORED-RATE-1 changes what "premium" means underneath every gated surface: a pass with `passEnd` at or before now reads as free. But no surface's content, copy or status changes, and no pass has been granted yet (the admin route is dark until `PASS_ADMIN_SECRET` is set).
- METER-1 records only: no limit, no refusal, no UI.

### 📋 Scope discovered? — **NO surface scope.** Five follow-ups and one owner question are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`; none sets a surface to Settling. `[FU-PASS-TRIAL-AFTER-EXPIRY]` may touch the trial surface once ruled.

> **2026-09-27 — CHUNK-RESILIENCE-1 (`#839` `b031caac`), trunk `b031caac`.**
> ★ **INFRA, ALL `/app` SURFACES AT ONCE: assets are pinned to the page's deployment (Vercel Skew Protection + `__vdpl` cookie) and a failed route chunk is retried.** LIVE, verified on production (6/6 smoke).

### ⬜ NO SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
This lane changes delivery, not any surface's content, state or scope. It makes every lazy-loaded `/app` route less likely to render "Something went wrong" (and a Soft 404 for Google) during a deploy, but no surface changes status.

### 📋 Scope discovered? — **NO surface scope.** Three platform/infra follow-ups are logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` (`[FU-PROD-HONOURS-PREVIEW-VDPL]`, `[FU-PREVIEW-ENTRY-HASH-DRIFT]`, `[FU-LAZY-OUTSIDE-APP-UNWRAPPED]`); none sets a surface to Settling.

> **2026-09-26 — PRICING-TB-1 OR-P6 + OR-P7 (`#830` `3417f2a0` + `#831` `759b9d69`), trunk `759b9d69`.**
> ★ **PRICING IS SETTLED.** OR-P6 resolved the conflict with `[FU-PRICING-MODEL-2026-09]`. Copy moves on six surfaces, all LIVE; the owner live-verify is OWED.

### ✅ Pricing (`/pricing`) — **"₹599 / month" → "₹599 for a month"; FAQ in pass terms** — LIVE
- **Scope: SETTLED** (was Settling in the PRICING-TB-1 entry below). The model: ₹999 / ₹599, till-boards k ≥ 1, one-time passes, no auto-renew (OR-P6).

### ✅ Sign-in OfferStrip — **"Founding member: ₹599 for a month ~~₹999~~, locked for every pass you buy. First 200 students."** — LIVE

### ✅ Paywalls (MockViewGate, PracticeLimitGate) — **"…at ₹599 for a month."** — LIVE

### ✅ Legal — refund — **"Monthly Plan" → "Month Pass"; Billing Errors drops "charged after cancelling"; head description re-worded** — LIVE

### ✅ Legal — terms — **the payment sentence says passes, one-time, no auto-renew** — LIVE (the heading "Subscription & Payment" is still open)

### ✅ Landing — price card — **"/mo" → "for a month"** (owner grant, two spans' text only) — LIVE

### ⬜ NO OTHER SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
The account menus still say "Manage subscription" (`[FU-PASSES-MANAGE-SUBSCRIPTION-MENU]`).

### 📋 Scope discovered? — **YES, resolved in-lane; logged in `DECISION_LOG` and §2a**

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*
- **SC5:** the "/month" rule applied mechanically inverted the OfferStrip's lock promise → owner Decision 1(b).
- **SC6:** subscription and cancel copy outside the "/month" rule → OR-P7.
- **SC4 (from the PRICING-TB-1 entry below): RESOLVED by OR-P6. Pricing's Scope is SETTLED.**

> **2026-09-26 — PRICING-TB-1 (`#827` `8ccd63ca` + `#828` `81973143`), trunk `81973143`.**
> ★ **FOUR SURFACES MOVE, LIVE (no flag):** Pricing, the sign-in OfferStrip, the mock/practice paywalls and the refund page. **Owner live-verify OWED.**

### ✅ Pricing (`/pricing`) — **BOARD-YEAR ₹5,999 → MONTHLY ₹599 (~~₹999~~) + A ONE-TIME TILL-BOARDS PRICE, 20% OFF** — LIVE
- The till-boards figures are computed in IST after load, and the static page carries only "Or pay once till your boards — 20% off."
- **Scope: SETTLING.** `[FU-PRICING-MODEL-2026-09]` (2026-09-20) disagrees with what shipped; the owner must rule. See §2a.

### ✅ Sign-in OfferStrip — **"₹8,999 / board year" → "or pay once till boards — 20% off"** — LIVE

### ✅ Paywalls (MockViewGate, PracticeLimitGate) — **"Unlimited …" → "Premium …"** — LIVE (copy only)

### ✅ Legal — refund (`/legal/refund`) — **7-DAY REFUND → NO-REFUND POLICY; TITLE, META AND TAB RENAMED** — LIVE

### ⬜ NO OTHER SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
- The landing page is unchanged: `Welcome.tsx` was forbidden. The capture rule for its countdown is prepared, not wired.
- The privacy and terms pages changed only in the refund tab label in their nav.

### 📋 Scope discovered? — **YES — logged in `DECISION_LOG` and §2a below**

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*
- **SC1:** P15. There was no reusable way to keep a clock-derived figure out of a captured page → OR-P1 (a capture strip rule).
- **SC2:** P16. No pricing JSON-LD emitter exists → OR-P2 (delete the unused constants; add nothing).
- **SC3:** OR-P3 ("unlimited"), OR-P4 (the refund policy) and OR-P5 (the refund meta and tab), all added by the owner mid-lane.
- **SC4 — UNRESOLVED:** `[FU-PRICING-MODEL-2026-09]` vs PRICING-TB-1. **Pricing's Scope stays Settling until the owner rules.**

> **2026-09-26 — CBSE-AUTO-1 (`#824` `d74db872`), trunk `d74db872`; and FREE-CHECK-1 switched on.**
> ★ **TWO SURFACES MOVE DARK: the CBSE page (`/cbse/class-10`) and Home (a CBSE banner).** Nothing a student sees changes until the owner sets `CBSE_MIRROR_LIVE=1` after the final audit passes. **Two FREE-CHECK-1 cells move DARK → LIVE** (owner-supplied facts).

### 🌑 CBSE page (`/cbse/class-10`) — **COMMITTED LINKS ONLY → MANIFEST OVERLAY, MIRRORED PAPERS READ "Download"** (behind `CBSE_MIRROR_LIVE`, unset)
- **Moved (dark):**
  - a paper whose manifest status is `ok`, or `source-missing` with a mirrored copy (CA-2), links its Storage copy and reads **"Download"**;
  - the circulars and the "Checked … on" date come from the manifest;
  - the "Sample papers awaited" pill reads "Sample papers out" only for a mirrored 2026-27+ SQP (CA-3);
  - the "opens the original on CBSE's own site" copy changes only when a row downloads.
- **Unchanged until a manifest exists:** with no manifest, or on any fetch failure, the page is today's page. The builder measured this as byte-identical, and the CI `prerender-capture` check matched the committed artifact.

### 🌑 Home — CBSE banner (DesktopHome + MobileHome) — **NONE → A DISMISSIBLE BANNER FOR THE NEWEST IMPORTANT CIRCULAR** (behind `CBSE_MIRROR_LIVE`, unset)
- **Moved (dark):**
  - a fixed C9 headline that links to `/cbse/class-10`;
  - a dismissal kept per circular in `localStorage["ltCbseBanner.dismissed.v1"]`, so that a newer important circular shows again.
- **Unchanged now:** with no manifest, or no important row, the banner renders nothing and the Home layout is unchanged.
- **Live-verify owed:** the banner's placement at phone and desktop width, and the dismissal persisting across a reload.

### ✅ Check & Improve — signed-out visitor — **ONE FREE MARKED UPLOAD — DARK → LIVE** (owner, 2026-09-26)
- `FREE_CHECK_ENABLED` and `VITE_FREE_CHECK_ENABLED` were switched ON on 2026-09-26, and the spec §5 live-verify passed. Railway on 1 replica (U5). WhatsApp and Instagram OK (U7).
- **PENDING owner confirmation (not passed):**
  - the shared-device retest;
  - the `free_check_signup` / `free_check_trial_start` analytics events.

### ✅ Landing CTA — **→ `/check-improve` — DARK → LIVE** (the same flag, `VITE_FREE_CHECK_ENABLED`, ON 2026-09-26)

### ⬜ NO OTHER SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
The privacy policy and the Login copy were already LIVE (`#822`). The landing fingerprint, the notes pages, the other Home content, Practice, Topic Hub, Chapter Test, Full Mock, Mistake Intelligence and Exam Trends are unchanged by this lane.

### 📋 Scope discovered? — **YES, FIVE — every one resolved inside this lane; logged in `DECISION_LOG` and §2a below**

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*
- **SC1:** C4's literal `/Type /Page` check is unsatisfiable on real CBSE files that use compressed object streams → the object streams are inflated with `node:zlib` (no dependency).
- **SC2:** the C4 3× ceiling rejects the real 2026-27 Maths Standard SQP → CA-1.
- **SC3:** C6 and C11 disagree on a source-missing paper → CA-2 (C6 wins).
- **SC4:** the hand-set "Sample papers awaited" pill was already false → CA-3.
- **SC5:** the SQP release notice lives on CBSE Academic's notifications index → CA-5 (the "Notifications- 2026" table on `circulars.html`; there is no separate page).

**No surface's Scope is left Settling:** all five were resolved and shipped inside `#824`. The final audit is still owed (OR-C1).

> **2026-09-26 — FREE-CHECK-1 (`#821` `39bae5f1` + `#822` `f30f9898`), trunk `f30f9898`.**
> ★ **ONE SURFACE MOVES, DARK: Check & Improve (`/check-improve`) for a signed-out visitor.** Two neighbouring cells move LIVE (unflagged): the privacy policy, and the Login copy.

### 🌑 Check & Improve — signed-out visitor — **LOCKED → ONE FREE MARKED UPLOAD (behind `VITE_FREE_CHECK_ENABLED`, OFF)**
- **Moved (dark):**
  - a signed-out visitor gets one whole upload marked;
  - the result waits on the device and saves to their account after a same-tab sign-in through `/login?redirect=%2Fcheck-improve`;
  - they are then offered the 7-day trial, which starts with one tap.

  This works at every width (one route, no mobile twin).
- **Unchanged while the flag is off:** a signed-out visitor is redirected to `/login`; a signed-in free student sees the Premium lock; paid grading is byte-for-byte the same.

### ✅ Privacy policy (`/legal/privacy`) — reCAPTCHA Enterprise disclosure — LIVE
The R12 sentence follows the Firebase Authentication sentence, and the prerendered page is regenerated (the diff is exactly that sentence).

### ✅ Login door — sign-up copy — LIVE
"We'll create your account and start your 7-day trial." → "We'll create your account." (OR-9). The old copy was false: a trial never started at sign-up.

### 🌑 Landing CTA — **sign-up → `/check-improve` when `VITE_FREE_CHECK_ENABLED` is on** (OFF: unchanged)

### 📋 Scope discovered? — **YES, FIVE, during pre-flight — every one owner-ruled BEFORE any build; logged in `DECISION_LOG` and §2a below**

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*
- **SC1:** a new server Firestore collection trips the studentDataMap drift guard → OR-3 (`NON_STUDENT_COLLECTIONS`).
- **SC2:** "today's global vision count" does not exist → OR-4 (the all-class total; free checks count).
- **SC3:** R12 changes the prerendered privacy page → OR-6 (regenerated only).
- **SC4:** the "3 more checks" copy promised a threshold the product does not have (P23) → OR-7.
- **SC5:** `/sign-up?redirect=` strands returning students → OR-8 (`/login`).

**No surface's Scope is left Settling:** all five were resolved and shipped inside this lane.

> **2026-09-21 — LANDING-MARK-FADE-1 (`#817` `bc11e800`), trunk `bc11e800`.**
> ★ **ONE SURFACE MOVES: the public landing (`/`, `/welcome`)** — and only its background fingerprint. Owner-ruled after live-verifying `#815`, and verified on both previews and on production.

### ✅ Landing — the background fingerprint's brightness rule
- **Moved:** the mark is now **bright wherever the right half is empty** and **faint only behind the two full-width card rows**, replacing `#815`'s "loud beside the hero, faint below". Implemented with one `IntersectionObserver` against the mark's own band, `aspect-ratio: 555/768`, and a 0.45s transition.
- **Unchanged:** every other cell of this surface. Mobile markup is byte-identical (no observer below 1000px), reduced motion is faint throughout, and nothing scroll-derived exists at scroll 0 — the captured markup is untouched (`seo:capture` drift 0).

### 📋 Scope discovered? — **NO**
One pre-existing defect was found and filed as a follow-up, not as scope: `[FU-LANDING-FONT-SWAP-CLS]` (web-font swap shifts the hero text on phones; present on production before this lane). No surface's Scope changes to Settling.

> **2026-09-21 — LANDING-FOLLOWUP-1 (`#815` `07073d9f`), trunk `07073d9f`.**
> ★ **ONE SURFACE MOVES: the public landing (`/`, `/welcome`)**, plus the notes pages' tab label. Every change was owner-ruled and verified on the preview against production (§4 9/9).

### ✅ Landing — copy, price, countdown, questions link, layout (Addendum A)
- **Moved:** the hero claim, the paid-card price (founding rate while open), the countdown (predictor, exam window), the questions link (`?tab=questions` + return ticket), header chrome (green Log in, class row right, pill removed), the right-half fingerprint, and the logo recut.
- **Unchanged, by link-level diff against production:** 11 of 13 links (Log in, both CTAs, sticky CTA, CBSE link, free plan, all footer links).

### ✅ Notes pages — the tab is "Competency-based questions"
- It opens from `?tab=questions`. **The captured body is unchanged apart from the 11-byte label** (26 pages, machine-regenerated).

### 📋 Scope discovered? — **NO**
Defects and copy gaps were filed as FUs, not scope: `[FU-GLOBAL-SHED-REFUSES-PAYING]` (limiter/pricing claim) and `[FU-EXAM-WINDOW-PARAGRAPH]` (landing copy, dated). No surface's Scope changes to Settling.

> **2026-09-21 — UID-HEADER-CLOSE-1 (`#812` `3b011bc7`), trunk `3b011bc7`.**
> ★ **NO SURFACE CELL MOVES.** The lane changes **who is served** on the paid routes, not what a signed-in student sees. For a student whose token is healthy, the request is byte-identical to before (the same two headers, one `getIdToken()` call, no delay), and the full vitest run is green.

### ⬜ NO SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
- **Changed behaviour on every paid surface, rare path only:** a signed-in student whose token cannot be fetched after three attempts is **refused with sign-in copy before the call** instead of being served.
- **The copy they meet varies by surface, and was audited per site.** Sign-in copy appears word for word on Check my answer, Tutor, and the Worksheet, Chapter Test and Full Mock grade panels. Desktop C&I, HPQ and Practice step solutions, and Quick Practice grading show honest generic copy. **§4.5 was waived by the owner for those four** → `[FU-SIGNIN-COPY-FOUR-SURFACES]`.

### 📋 Scope discovered? — **NO**
Two **defects** were found, not scope: `[FU-QP-RETRY-BUTTON-DEAD]` (Practice, on trunk, **most urgent**) and `[FU-TUTOR-402-RAW-CODE]` (Tutor). No surface's Scope changes to Settling.

> **2026-09-21 — ANALYTICS-1 (`#811` `19ab44d0`), trunk `19ab44d0`.**
> ★ **NO SURFACE CELL MOVES.** This lane added **instrumentation across surfaces, not behaviour on any of them** — measured, not assumed: all 7 instrumented surfaces render **identical text** on the preview and on production, **with the vendor live**. ⚠ **The owner live-verify in §6 is still outstanding** (`[FU-ANALYTICS-LIVE-VERIFY]`).

### ⬜ NO SURFACE CELL MOVES — stated plainly, per `CLAUDE.md` §10
- **Measured on seven surfaces**, preview vs production, vendor live: `/app/` 1470=1470 · `/app/notes/real-numbers` 9640=9640 · `/app/topic-hub/real-numbers` 1368=1368 · `/app/practice-hub` 1251=1251 · `/app/check-improve` (→ `/app/login` on both) 1143=1143 · `/app/cbse/class-10` 3423=3423 · `/app/sign-up` 1180=1180 — all identical.
- **Prerendered bodies byte-identical** — `body_bytes_total=4180330` before and after; `seo:capture` left `prerendered/**` unchanged.

### ✅ NEW CAPABILITY (not a surface) — PRODUCT ANALYTICS — **NONE → COOKIELESS PAGE VIEWS + A SIGNUP COUNT**
- Page views on every SPA route change; one `sign_up` per new account; no identifier.
- Recorded here because it is new, **not as a surface cell**: it changes what the owner can see, not what a student sees.

### 📋 Scope discovered? — **NO**
Seven follow-ups are logged in `OPEN_QUESTIONS` 2026-09-21. None is scope on a surface: one is a standing constraint on future routes, four are owner items, and two are recorded facts.

> **2026-09-20 — LANDING-MERGE-1 (`#806` `6a892090`), trunk `6a892090`.**
> ★★ **ONE CELL MOVES, AND IT IS THE FRONT DOOR ITSELF: the landing is now ONE component at every width.** Verified on the Vercel preview at 390/768/1024/1440. ⚠ **Cells move on live evidence, not code evidence — the OWNER LIVE-VERIFY in §6 is still outstanding** (a physical iPhone for the home-indicator clearance, and the large-desktop scroll). Marked accordingly below.

### ✅ CELL — PUBLIC LANDING (`/` signed-out desktop, `/welcome` every width) — **TWO COMPONENTS → ONE**
- **One CSS-only responsive component**, three mobile-first breakpoints, **no `useIsDesktop()`**. `MobileWelcome.tsx` (403 lines) and its test are deleted; the router's width branch is gone.
- **Preview-verified at four widths** — same component, identical H1, 3 cards each; **four differing screenshot hashes** as the control, and rendered-text lengths proving none is blank.
- **The frozen >=1180px layout is dropped, deliberately.** The page scrolls at every width.
- **The legal footer is outside every `<section>`** — the property that stops a future `stripAuthChrome` deleting the one crawl path Google has followed. Asserted with a control.
- **The CBSE return ticket survives with its `backLabel`**; the footer's link keeps `returnTo` only, deliberately.
- **No trial promise** — 0 matches on the preview, with the same grep finding the string still live on production as the control.
- ⏳ **NOT YET OWNER-VERIFIED LIVE:** the sticky CTA on a real iPhone (headless Chromium reports `env(safe-area-inset-bottom)` as 0, so the geometry was measured with the inset **substituted**), and the large-desktop scroll.

### ✅ CELL — OUTBOUND CRAWL PATH FROM THE LANDING — **`/app/` → A REAL PRERENDERED PAGE**
The prototype's "Just looking? Explore the product" pointed at `/app/`, which is **not captured** and was therefore never a crawl path. Owner replaced it with a link to a real board question with a step-marked solution at `/notes/trigonometry` — a **prerendered, indexed** page (187,735-byte artifact, per-step marks verified, with a control proving the markers are absent from a page that has no such tab).

### ⬜ CELL UNCHANGED — HOMEPAGE PRERENDERING — **STILL EXCLUDED, AND THIS LANE DID NOT CHANGE IT**
⚠ **Do not read the merge as progress on this cell.** The root is excluded because `RootEntry` serves the landing to a signed-out visitor and `DesktopHome` to a signed-in one — an **AUTH** split. `#806` collapsed the **WIDTH** branch, which leaves that reason true word for word. **The build proves it: `applied=59 (root excluded)`.** See `[FU-SEO-ROOT-CAPTURE]` and `[FU-HOMEPAGE-AI-INVISIBLE]`.

### ⚠ SCOPE DISCOVERED — PRICING COPY ON THIS SURFACE
The landing's plan card renders `PRICE_MONTHLY_LIST_DISPLAY` with a **"/mo"** suffix. The owner's 2026-09-20 ruling (`[FU-PRICING-MODEL-2026-09]`) establishes **one-time passes with no recurring billing**, and bans the slash because it implies an auto-renewal that does not exist. **The figure will follow `pricing.ts` automatically; the suffix will not.** Scope status for this surface: **SETTLING** — owned by PAY-1, not by a landing fix.


> **2026-09-19 — CBSE-PAGE-1 (`#804` `f7bd1daf`), trunk `f7bd1daf`.**
> ★★ **ONE NEW SURFACE, AND IT IS A FRONT DOOR.** `/app/cbse/class-10` is public, crawlable and reachable from eight existing surfaces. **OWNER-VERIFIED LIVE 2026-09-19** on a Maths chapter test and a Science full mock. Cells move on live evidence, not code evidence.

### ✅ CELL — CBSE 2027 PAGE (`/app/cbse/class-10`) — **DID NOT EXIST → PUBLIC, CRAWLABLE, AND REACHABLE EIGHT WAYS**
- **20 official CBSE links**, every one HEADed live; 19 serve PDF/ZIP, the 20th is CBSE's circulars index and is labelled as such. Four dead `*VIC*` variants CBSE still links are pinned absent.
- **Unit marks from the official 2026-27 syllabus PDFs** — Maths Algebra 20, Science Chemical Substances 25, both totalling 80.
- **Six `<details>` trap cards whose answers are in the DOM when closed** — the whole SEO point. A no-JS `curl` returns all six answers and "Essential Repeat"; the same `curl` against production returned nothing, which is the control.
- **Sitemap 59 → 60**, self-canonical, own head entry, own prerendered fragment.
- **One component at every width, no width hook** — three CSS breakpoints; the DOM skeletons at 390 and 1440 are identical.
- ⚠ **Shell-classified like `/exam-trends`** (`isDesktopShellRoute` + `isMobileSelfChromedRoute`), which **does** change the prerendered body (+6.4 KB of sidebar). That is consistency with the most SEO-important page on the site, not leakage.
- ⚠ **Scope discipline for whoever touches this next:** the route carries **no year by design**; the `Cbse2027*` filenames are knowingly out of step and are to be renamed when Classes 11-12 arrive. Dark mode is a **deliberate omission** — the app has zero `prefers-color-scheme` handling anywhere.

### ✅ CELL — EIGHT EXISTING SURFACES — **GAINED A LINK, AND NOTHING ELSE MOVED**
Footer (beside Chapters) · Exam Trends · notes · topic hub · both landings · chapter test · full mock. Notes, topic hub and Exam Trends were diffed against production: **identical apart from the added line**. The two auth-gated intros were cleared by owner live-verify.


> **2026-09-18 — SEO-MAINTENANCE (`#801` `2670c87d`, `#802` `290d2fe6`), trunk `290d2fe6`.**
> ★★ **ONE CELL MOVES, ON THE HONESTY AXIS: WHAT THE FRONT DOOR CLAIMS.** The landing page is the first thing a signed-out visitor and every crawler sees, and it stated 17 measurements this product has never measured. It no longer states any of them.
> **OWNER-VERIFIED LIVE on production 2026-09-18:** 4 cards, **3 `Sample` tags**, **zero fabricated figures**, bar widths intact at 92/88/75/68. Cells move on live evidence, not code evidence.

### ✅ CELL — PUBLIC LANDING PAGE (`/app/`, desktop ≥1024px) — **FABRICATED RESULTS → HONEST ILLUSTRATIVE PREVIEW**
- **17 invented measurements removed** — four top-scoring percentages, a 76% progress ring reading "Strong!", `Mocks 12`, `Accuracy 78%`, `Rank Top 12%`, `+18% this month`, four subject-strength percentages, and a practice session frozen at `08:34` with `12 / 20` answered.
- **A `Sample` label on stages 1, 2 and 4.** Measured in a real browser: **12px** (floor 11px), `#2f4f73` on `#e9f0f9`, **7.36:1** (floor 4.5:1), 65×19px, visible, identical at 1440 and 1024.
- ★ **The layout did not move.** Every card's outer box is pixel-identical (333×261), as are the story section, rail, Explore CTA, MI area, benefits and legal footer. ⚠ **One exception, ruled and recorded:** inside ProgressCard the navy panel is **14px shorter** because production's `Rank / Top 12%` wrapped to two lines and `—` does not. Nothing outside card 4 moves.
- ⚠ **Scope discipline for anyone who touches this next:** the bar widths and the ring's `conic-gradient` arc are **geometry and deliberately survive** — `ExamTrendsCard` stores each percentage twice, once as the label and once as the width. A guard asserts the widths are still `["92%","88%","75%","68%"]`, so flattening the bars turns CI red.
- ⚠ **`CheckImproveCard` and `PracticeCard`'s sample question are untouched by ruling** — a worked example is illustrative content, not a claim about outcomes. The distinction is *sample questions* (fine) vs *numbers presenting as results* (not fine).

### ✅ CELL — ASSET DELIVERY (`/app/assets/**`) — **A MISSING FILE IMPERSONATED A PAGE → IT 404s**
- Live on production: `404 text/plain` where it was `200 text/html`. Real assets unaffected — js, css, **webp figures** and **fonts** all 200, fetched in the same run as the 404, which is what rules out a rewrite loop.
- ⚠ **This is a reporting change, not a cure.** Chunks still go missing; that is deploy skew and its fix is paid. See `[FU-SKEW-PROTECTION-UNAVAILABLE-ON-FREE-PLAN]`.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- **Mobile landing (`MobileWelcome`, <1024px):** unchanged and **byte-identical** between preview and production (`b907f907a857acc2`, 71,496 bytes). ✅ It carries **no** fabricated figures and never did.
- **Notes, Topic Hub, Practice, Exam Trends, Highly Probable:** untouched. `robots.txt`, `sitemap.xml`, `llms.txt`, `favicon.svg` and the **IndexNow key** all verified intact — the key's **body** compared to production, not merely its status.
- **The grader, Mistake Intelligence, Check & Improve, the tutor, `/me`, auth and entitlement:** untouched. No gate, wrapper or tier moved.

### 📋 Scope discovered? — **YES, ONE — logged in `DECISION_LOG` and §2a below**
**The public landing page is TWO surfaces, not one.** `App.tsx:850` renders `Welcome.tsx` at ≥1024px and `MobileWelcome.tsx` below it. This board has tracked "the landing page" as a single cell; it is two components with separate copy, and a change to one is invisible on the other. **Scope for the landing surface is set to Settling** until the two are assessed as a pair. See `[FU-WELCOME-DESKTOP-ONLY-BELOW-1024]`.


> **2026-09-18 — CBQ-TAB-1 (`#799`, `ce22b54a`), trunk `ce22b54a`.**
> ★★ **ONE CELL MOVES, ON THE AXIS THIS BOARD ADDED IN SEPTEMBER: WHAT A CRAWLER CAN ACTUALLY READ.**
> The notes pages have been prerendered, sitemapped and indexed since `#782`. What they carried was explanation. They now carry **questions with step-marked solutions** — the asset no competitor has at scale, and the one that had never once been visible outside the app.
> **OWNER-VERIFIED LIVE on production 2026-09-18:** `191,894` bytes, **45 `mark` occurrences**, up from `186,231` and **zero**. Cells move on live evidence, not code evidence.

### ✅ CELL — NOTES PAGES (`/notes/:topicSlug`) — **EXPLANATION ONLY → EXPLANATION + 3 BOARD QUESTIONS WITH FULL STEP-MARKED SOLUTIONS**
- **All 26 topics**, 3 questions each, 78 total, **0 without solution steps**. Panel words **159–608, median 408**.
- ★ **Readable with JavaScript disabled**, which is the only reading that counts here — no major AI crawler executes JS. `curl` on the preview returned `questionsFound=3/3 stepsFound=9/9` where production returned `0/3` and `0/9`.
- ★ **The solution is not click-gated**, asserted with the tab **INACTIVE** on the served HTML: `aria-selected="false"`, bare `.lt-note__panel` class, step text present anyway. Zero buttons inside the panel, pinned by a test.
- **The tab appears in BOTH mounts** — the notes page and the `NoteModal` popup a student opens from a chapter page — because `<Note>` is shared. Intended; verified in a real browser, 4 tabs, other three unchanged, 0 page errors.
- **A CTA into a pre-built competency practice set**, verified live to land on the built set rather than the picker.
- ⚠ **Scope discipline for anyone who touches this next:** the content is a **generated, committed JSON artifact**, not a live bank read. Do not import `canonicalQuestionBank` into the note — 11 MB across 413 files, on 26 prerendered pages. Regenerate with `node --import tsx scripts/generateBoardQuestions.ts`.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- **Topic Hub, Practice, Exam Trends, Highly Probable:** unchanged. Verified by fetching each from the preview and from production and byte-comparing with asset hashes normalised — **identical**, and none contains board-questions content.
- Corroborated structurally: the prerendered refresh touched exactly the **26 notes files** and **0** other pages.
- **The grader, Mistake Intelligence, Check & Improve, the tutor, `/me`, auth and entitlement:** untouched. No gate, wrapper or tier moved in this lane.

### 📋 Scope discovered? — **NO**
No surface was found to have undocumented scope, so nothing is logged in `DECISION_LOG` or §2a and no Scope cell is set to Settling. The one thing this lane learned about a *neighbouring* surface — that the practice route auto-builds on a bare `topic=` and falls back to the picker on `source=practice` — is existing, documented behaviour (`deriveArrivedTargeted`, with its own exported invariant and in-code comment), not newly discovered scope.

> **2026-09-16 — AUTH-GATE-MOVE-1 (`#793`, `5c5fc57b`), trunk `5c5fc57b`.**
> ★★ **FOUR CELLS MOVE, AND THEY MOVE ON AN AXIS THIS BOARD HAS NEVER TRACKED: REACHABILITY WHILE SIGNED OUT.**
> The 2026-09-16 `#787` note below predicted exactly this and asked for it: *"removing that redirect makes Practice a signed-out-reachable surface for the first time. Its cells were only ever assessed signed in."* That is now true of four surfaces, not one.
> **OWNER-VERIFIED LIVE on production 2026-09-16** (both tiers). Cells move on live evidence, not code evidence.

### ✅ CELL 1 — QUICK PRACTICE — **SIGNED-IN-ONLY → REACHABLE SIGNED OUT**
- `PracticeLimitGate` no longer redirects a visitor with no user to `/login`. A signed-out student reaches the set-picker, builds a set, answers questions, and reveals stored step-marked solutions.
- ★ **The 10/day limit that gate appeared to enforce was DEAD CODE** — `recordQuestionAnswered` has zero call sites. Nothing was being limited before, so nothing was lost.
- **Grading is the boundary:** a signed-out student meets "Sign in to check your answer", and at session end "Sign in to check your answers", with **no paid call made**.

### ✅ CELL 2 — PREDICTED QUESTIONS (`/highly-probable`) — **PREMIUM-ONLY → OPEN TO EVERYONE**
- Both routes lost `RequirePremium`. Questions and stored solutions render for anyone, signed in or not. **Confirmed on production post-merge** (5048 chars, no premium block, where it previously redirected to `/login`).
- Grading stays gated inside `SolutionChecker`, which this page mounts — so the content opened without the spend opening.

### ✅ CELL 3 — WORKSHEET BUILDER — **PREMIUM-ONLY PAGE → FREE TO BUILD AND FREE TO DOWNLOAD**
- The gate moved off the whole component and onto `WorksheetGradePanel`, the only control that reaches `/api/grade-worksheet`.
- ★ **Both PDF downloads are free and structurally cannot be re-gated by accident** — they sit above the wrapper, and a guard test asserts that ordering.
- ⚠ The premise that justified the old wall — "worksheet generation reaches `/api/grade-worksheet`" — was **false**; the file imports no AI client.

### ✅ CELL 4 — CHAPTER TEST / FULL MOCK (view) — **1 PER WEEK → 1/DAY ANONYMOUS, 3/DAY SIGNED-IN FREE**
- **OWNER-VERIFIED LIVE, both tiers, 2026-09-16.** Anonymous: paper 1 opens, paper 2 walls. Signed-in free: papers 1–3 open, the 4th walls with "Free accounts open 3 papers a day".
- The route comment claimed 1/day while the constant enforced 1/**week**; code and comment now agree.
- ★ **Crawler safety is pinned both ways** and is why the chapter pages are indexed: a fresh context (no `localStorage`, i.e. Googlebot) **always** renders, AND the limit **does** fire once the allowance is spent in that same context.
- ★ A **trial-expired** student is now counted as signed-in free (3/day) rather than walled at zero — owner-ratified; see `OPEN_QUESTIONS_AND_FOLLOWUPS.md` 2026-09-16.

### ⬜ NO OTHER CELL MOVES — stated plainly, per `CLAUDE.md` §10
- **Tutor, Check & Improve, Weak Area Practice, Exam Simulation, Chapter Hub:** unchanged. Their `RequirePremium` wrappers are untouched — verified twice, in source (6 wrappers, 6 closers) and in the **shipped bundle** (`featureLabel` census across every emitted chunk).
- **The grader, Mistake Intelligence, the graded answer sheet, `/me`:** untouched.
- **Nothing became newly premium-only.** No surface lost anything.

### ⚠ §2a — SCOPE DISCOVERED THIS LANE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*
1. ★★ **THIS BOARD HAS NO SIGNED-OUT AXIS.** Every cell was assessed signed in, because until `5c5fc57b` that was the only way to reach any of these surfaces. Four surfaces now have **two** states worth tracking — signed-out and signed-in — and they can differ. **Scope: Settling** on Quick Practice, Predicted Questions, Worksheet builder, and Chapter Test / Full Mock until the board decides whether to split the axis or annotate per cell.
2. ⚠ **SEO CONSEQUENCE, UNMEASURED.** Three surfaces that returned a login redirect to a crawler now return real content. That is the outcome the lane wanted, but **no indexing measurement has been taken** — `#782`'s indexing evidence predates this change entirely. Nobody should claim an SEO result from this lane yet.
3. ⚠ **`PracticeLimitGate` is now a provider with no limit.** Its counter is dead, its redirect is gone, and it exists to satisfy `App.tsx:1020` and the routing contract test. Whoever revisits practice limits should decide whether to wire the counter or delete the gate — not assume it is doing something.
> **Scope: SETTLING on the four surfaces above; UNCHANGED everywhere else.**


> **2026-09-16 — `#787` §6 live-verify result (docs only), trunk `b145c2e0`.**
> **NO SURFACE CELL MOVES.** Nothing a student sees changed; the two checks that ran confirm existing behaviour (premium grades, free gets the 402 upgrade path).
> - ⚠ **Check 3 could not run:** a signed-out visitor cannot reach a practice question at all (`PracticeLimitGate.tsx:65-67`, `App.tsx:1020`), so "reveal a stored solution while signed out" has no reachable UI path today. It is **transferred to AUTH-GATE-MOVE-1's live-verify**, not dropped.
> - **For whoever builds AUTH-GATE-MOVE-1:** removing that redirect makes Practice a **signed-out-reachable** surface for the first time. Its cells were only ever assessed signed in.
> **Scope: UNCHANGED on every surface; nothing goes to §2a or `DECISION_LOG.md`.**

> **2026-09-15 — SEO-ALLCHAPTERS-RESTYLE-1 (`#786`, `85ecc1d1`) + -2 (`#789`, `60c1ed21`), trunk `60c1ed21`.**
> **NO SURFACE CELL MOVES.** Both change the appearance of one block on Exam Trends (a `Locked` surface): the "All chapters" directory is now a footer with muted-grey 11px links, green on hover, and no visible title.
> - The directory's content, its 26 links, its cold-load mount, the ranked bands, the subject toggle and the band defaults are unchanged (measured against production).
> - ⚠ **For anyone redesigning Exam Trends:** the block's accessible name is now `aria-label="All chapters"` on the `<nav>`. Receding is allowed; hiding is not (see the 2026-09-14 note below).
> **Scope: UNCHANGED on every surface; nothing goes to §2a or `DECISION_LOG.md`.** This is owner-ruled appearance on an already-recorded addition.

> **2026-09-15 — ENTITLEMENT-NO-CREDENTIAL-1 (`#787`, `355b1ccc`), trunk `355b1ccc`.**
> **NO SURFACE CELL MOVES.** The change is server-only.
> - **Why nothing a student sees changed:** today a signed-out student is sent to login before any paid CTA, so no student path sends an identity-less paid request. Signed-in students send a token and/or uid header and are unaffected. Stored solutions still render signed out.
> - ⚠ **For Check & Improve, Worksheets and the Tutor:** from `355b1ccc` a **signed-out** click that reaches a paid route gets **402**, where it was previously served. That becomes student-visible only when AUTH-GATE-MOVE-1 removes the client login redirects. `SolutionChecker`'s signed-out "unlocked" rule and its comments (`:139-152`, `:420-423`) are stale and handed to that lane (`OPEN_QUESTIONS_AND_FOLLOWUPS.md` 2026-09-15).
> - ⚠ The paywall is **not** watertight: a forged uid header is still served (`[FU-UID-HEADER-TRUSTED-UNVERIFIED]`).
> - `#786` (`85ecc1d1`) is on trunk with its handoff owed by its own lane. **This note does not assess its cells.**
> **Scope: UNCHANGED on every surface; nothing goes to §2a or `DECISION_LOG.md`.**

> **2026-09-14 — first indexing evidence after `#782` (docs only), trunk `fe3bb61e`.**
> **NO SURFACE CELL MOVES.** Nothing a student sees changed.
> ⚠ **For anyone redesigning Exam Trends (a `Locked` surface):** its "All chapters" directory is now **evidenced as load-bearing for search**. It is the only cold-load path to any Science chapter, and a Science chapter (`life-processes`) was indexed via it. Removing, hiding or lazy-mounting it is a regression even if every visual cell stays ✅. See `OPEN_QUESTIONS_AND_FOLLOWUPS.md` 2026-09-14.
> **Scope: UNCHANGED on every surface; nothing goes to §2a or `DECISION_LOG.md`.**

> **2026-09-13 — SEO-NOTES-AND-LINKS-1 (`#782`, `8922195c`), trunk `8922195c`.**
> **NO SURFACE CELL MOVES. Checked row by row against what a student sees.**
> - **Topic Hub:** the Notes control is now an `<a href>`, but a plain click still opens the same popup. The same `<Note>` is now also reachable at `/app/notes/<slug>` (new tab, search arrival). That is a second **address** for an already-✅ Notes surface, not a new surface: same component, same content.
> - **Exam Trends:** Learn is now an anchor with an identical plain click. A compact, visible **"All chapters"** directory was added at the page foot. It is an addition to a `Locked` surface, owner-ruled, so it is recorded here rather than silently absorbed. No completion cell changes.
> - **Landing / Pricing:** the public footer gains a **"Chapters"** link before the unchanged legal links, and desktop Explore is an anchor to the same destination. `[FU-LEGAL-CONSOLIDATE-UNDER-ONE-ROOF]` is still pending; the relocation should carry the Chapters link with it.
> - **Scope: UNCHANGED on every surface.** No scope was discovered, so nothing goes to §2a or `DECISION_LOG.md`.
> - **Owner live-verify owed:** `[FU-SEO-NOTES-AND-LINKS-1-LIVE-VERIFY-OWED]`.

> **2026-09-13 — SEO-PRELOAD-CRASH-1 (`#776`, `62782e6f`) + SEO-PRELOAD-NET-1 (`#779`, `72aef5dd`), trunk `72aef5dd`.**
> **NO SURFACE CELL MOVES, and that is the correct answer rather than an unchecked one.**
> `#776` and `#779` change how the app survives a stylesheet that fails to load: the page now
> renders with that stylesheet missing instead of showing the error boundary. **That was not a
> failure any cell on this board recorded** — every cell describes behaviour on a normal network,
> and on a normal network nothing a student sees changes. Measured: every unblocked arm renders
> identically to production with 0 `console.error`.
> ⚠ **The surfaces it protects cut across the board** (Practice, Check & Improve, Worksheets, Full
> Mock, Chapter Test, Tutor, HPQ, Exam Simulation, Mock Paper, and Notes on Topic Hub). Protection was
> browser-verified only on Full Mock, Chapter Test and Notes, with Check & Improve and Worksheets as
> redirect-only support (`[FU-PRELOAD-NET-UNBLOCKED-STYLESHEETS]`). **Not a reason to flip any cell.**
> ⚠ **A board-reading lesson, for anyone setting a cell's "gated" status:** gating lives in page
> components as well as in `App.tsx` — `DesktopCheckImprovePage.tsx:3291` and
> `WorksheetGenerator.tsx:1503` wrap the whole page in `RequirePremium`
> (`[FU-GATE-LIVES-IN-THE-COMPONENT]`); Full Mock / Chapter Test / Mock Paper are behind a
> localStorage-only weekly free view (`[FU-MOCKVIEWGATE-LOCALSTORAGE-ONLY]`).
> **Owner live-verify owed** — `[FU-SEO-PRELOAD-NET-1-LIVE-VERIFY-OWED]`.
> **Scope: UNCHANGED on every surface — no scope was discovered; nothing goes to §2a or `DECISION_LOG.md`.**
> ⚠ **`#777` (content(bank), `d4fcc65e`) also landed and is another lane's work.** This lane did not
> review it and flips no cell for it; whoever ran it owes this board its cells (`[FU-PR777-HANDOFF-OWED]`).

> **2026-09-11 — SEO-SOCIAL-HEADS-1 (`#775`, self-merged as `f52cb703` under standing authorization), trunk `7eddabee` after `#773`.**
> **NO SURFACE CELL MOVES, AND THAT IS THE CORRECT ANSWER RATHER THAN AN UNCHECKED ONE.** `#775`
> changes `<head>` metadata in the 32 static files emitted after `vite build` — `og:title`,
> `og:description`, `twitter:title`, `twitter:description` now carry each page's own copy instead of
> the home page's. **Nothing a student sees in the app changes**; the affected surface is the link
> preview a scraper renders off-site, which is not a tracked surface on this board. Same category as
> `#768` SEO-CANONICAL-1, recorded the same way in the note above.
> ⚠ **The one in-product surface this touches is `index.html`, and it is UNCHANGED by design** —
> `writeStaticHeads.ts` skips the root path, so the home page keeps its marketing copy. Verified by
> `curl` against production after the deploy: `/app/` still returns the marketing `og:title` in its
> original multi-line shape while `/app/topic-hub/trigonometry` returns
> `Trigonometry — CBSE Class 10 Maths | LazyTopper`. That pair is also the lane's **non-expiring
> control** — see `CURRENT_STATE.md` §2.
> **Owner live-verify owed** — three WhatsApp pastes (a chapter URL, the home page, one non-chapter
> advertised page) — `[FU-SEO-SOCIAL-HEADS-1-LIVE-VERIFY-OWED]`.
> **Scope: UNCHANGED on every surface — no scope was discovered; nothing goes to §2a or `DECISION_LOG.md`.**
> ⚠ **`#772` SURFACE-1, `#773` ELEC-FIX-1 and `#774` STEPMARK 5 + LIGHT-FIX-1 also landed today and
> are OTHER LANES' WORK.** `#772`'s subject (which questions are drawable on Chapter Test and Full
> Mock) is squarely a surface-tracker matter and **this lane did not review it, so no cell is flipped
> for it here.** Whoever ran that lane owes this board its cells.

> **2026-09-11 — RULINGS 1–4 + STEPMARK 6 + SEO-CANONICAL-1 + HALF-1 + FIG-SCI-2 (`#764`+`#765`+`#768`+`#769`+`#770`), trunk `c355e6a3`.**
> **TWO FIGURE CELLS MOVE; TWO PRs MOVE NONE.** (1) **2 MATHS ROWS ON PRACTICE (`PracticeQuestionCard`) ·
> CHAPTER TEST · FULL MOCK · HPQ (`HighlyProbableQuestions`) · MOCK PAPER** — `#764` bound
> `CBE-M-CG-A-001` / `CBE-M-CG-B-002` to the Item Bank p230 crop after correcting both stems to the printed
> figure; `mathsFigureVisuals.ts` **88 → 90**. The other 71 flips in `#764` (53 Z3 + `SP-M-2022-TRIG-E-001`
> + 9 maths + 10 science) turn `requiresDiagram` to `false` on rows whose source prints no figure — they
> REMOVE a figure demand, not bind one; no cell for that beyond the reduced figure-demanding count in
> `CURRENT_STATE.md`.
> (2) **48 SCIENCE ROWS (49 entries) ON PRACTICE · CHAPTER TEST · FULL MOCK** (HPQ / Mock Paper do NOT
> move — they do not read the bank for science rows, per the TIERMAP-1 note below) — `#770` binds
> Foundation 3 · chapterwise 12 · board papers 16 · sample/pre-board 13 · SQP 2 · APQ 2; science binder
> **157 → 206**, bound rows **295 → 343**, figure-demanding **bound 340 / unbound 99** of 439 (HANDOFF-VERIFIED
> from the `#770` commit message). 54 further flips in the same PR remove a figure demand rather than bind
> one, same shape as `#764`'s non-CG flips. Owner live-verify owed — one Foundation/Light and one
> board-paper Electricity figure on Practice / Chapter Test / Full Mock — `[FU-FIG-SCI-2-LIVE-VERIFY-OWED]`.
> **`#765` (STEPMARK 6 electricity) and `#769` (HALF-1) MOVE NO SURFACE CELL** — both are annotation-only
> (`[N mark]` step prefixes; Unicode `[½ mark]` parsing), changing the publishable CONTRACT, not any
> rendered surface. **`#768` (cofounder SEO-CANONICAL-1) is not a tracked surface on this board.**
> **Scope: UNCHANGED on every surface — no scope was discovered; nothing goes to §2a or `DECISION_LOG.md`.**

> **2026-09-11 — WS-1 (`#760`) + FIG-SCI-1 (`#761`) + PR-3 (`#763`), trunk `fa3662db`; all three merged by the owner, 12:43:10 · 12:51:40 · 13:43:16 +05:30.**
> **TWO KINDS OF CELL MOVE, AND ONE PR THAT MOVES NONE.** (1) **WORKSHEETS topic coverage: 10 → 13 Science
> chapters** — `heredity`, `magnetic-effects-of-electric-current`, `human-eye-and-colourful-world` are offered
> again with their board weightage (`SCIENCE_KEY_TO_TREND_KEY` fixed in the same PR; without it a restored
> chapter drew weight 1); **682 rows** are reachable from Worksheets that were not (LANE-REPORTED at the WS-1
> head; the mechanism HANDOFF-VERIFIED from the `#760` diff). This cell moved ON TRUNK; it flips to VERIFIED on
> the owner's live-verify of `/practice/worksheets` — `[FU-WS-1-LIVE-VERIFY-OWED]` — the rule the TIERMAP-1
> note below set. `[FU-WORKSHEETS-RETIRED-TWINS-OLD-KEYS]` stays open for the un-routed twins' dead keys.
> (2) **FIGURE CELLS MOVE FOR 109 SCIENCE ROWS ON PRACTICE (`PracticeQuestionCard`) · CHAPTER TEST · FULL
> MOCK** — the three bank-reading surfaces that mount `QuestionVisualAid`. Figure-demanding rows bound
> **183 → 292** of 493; `SCIENCE_FIGURE_VISUALS` **48 → 157** (LANE-REPORTED at the FIG-SCI-1 head; build
> control CONTROLLER-RECORDED: 4 probed assets present in `dist/public/app/figures/...`, the decorative
> control absent). **HPQ and MOCK PAPER do NOT move: they mount the renderer but do not read the bank**, so
> no bank row's binding can reach them. ⚠ Correction of record, made here rather than by rewriting the dated
> note: the FIG-MATHS-1 note below counted HPQ and Mock Paper among its five moved cells; on the TIERMAP-1
> census (same day) neither reads the bank. Owner live-verify owed — one Electricity + one Light figure on
> Practice / Chapter Test / Full Mock — `[FU-FIG-SCI-1-LIVE-VERIFY-OWED]`.
> (3) **`#763` PR-3 MOVES NO SURFACE CELL** — `publishability.ts` has exactly one importer, its guard test;
> nothing rendered reads `isPublishable` yet. What moved is the CONTRACT: **publishable 2,982 → 3,212 on trunk**
> (CONTROLLER-RECORDED, live at `fa3662db`; `requires-absent-figure` 392 → 162), and content PRs no longer edit
> the pin file (`#764` green 38/38 with no pin edit). Stated so the number is not read as a surface change.
> **Scope: UNCHANGED on every surface — no scope was discovered by any of the three lanes; nothing goes to §2a
> or `DECISION_LOG.md`.** 201 figure-demanding rows remain unbound and still serve on every surface with no
> note (ruling 5's UI lane is still owed); `#764` (draft) clears ≈70 of them as a flag defect, not a figure gap.

> **2026-09-11 — TIERMAP-1 (`#759`), trunk `e0d17da1`, merged by the owner 2026-09-11T12:23:45+05:30.**
> **NO SURFACE CELL MOVES.** `#759` is a type field (`questionProvenance` / `shapedFrom` on
> `CanonicalQuestion`, `predictionTypes.ts` +18) and a guard (`questionProvenance.guard.test.ts`); no
> row changed, no renderer changed, the pin file is not in the diff. Stated plainly, per `CLAUDE.md` §10.
> **Scope: UNCHANGED on every surface — nothing goes to §2a or `DECISION_LOG.md`.**
> ⚠ Two facts a reader of this matrix should carry (CONTROLLER-RECORDED, scouts at `a157c741`):
> **no bank surface filters AI rows or `requiresDiagram`** — Practice is the universal door with no
> structural filter; Chapter Test and Full Mock exclude non-MCQ 1-markers (Full Mock also MCQ-shaped rows
> with marks 2–5 and unkeyed MCQs); **HPQ / Mock Paper / Weak Area / Check & Improve do not read the bank
> at all.** And **WORKSHEETS cannot offer `heredity` / `magnetic-effects-of-electric-current` /
> `human-eye-and-colourful-world` (682 rows)** — a reachability defect on a live surface, fix in flight as
> WS-1 (draft PR, head `d131b4b9`; owner merges after green; live-verify owed) —
> `[FU-WORKSHEETS-RETIRED-TWINS-OLD-KEYS]`. That cell flips when WS-1 is live-verified, not before.

> **2026-09-11 — FIG-MATHS-1 (`#757`), trunk `a157c741`, merged 2026-09-11T02:06Z.**
> **FIVE FIGURE CELLS MOVE FOR 88 MATHS ROWS: PRACTICE (`PracticeQuestionCard`) · CHAPTER TEST ·
> FULL MOCK · HPQ (`HighlyProbableQuestions`) · MOCK PAPER.** `QuestionVisualAid`, the binder's only
> renderer, is mounted on all five, so one binding reaches each; 88 rows that demanded a figure now
> render the one their source printed (LANE-REPORTED at `a157c741`; bundle control: a bound id
> appears in `visualConceptRegistry-*.js` and `canonicalQuestionBank-*.js`, a bogus id in 0 chunks).
> Figure-demanding rows bound **95 → 183** of 493; `mathsFigureVisuals.ts` **70 → 158**.
> **Scope: UNCHANGED on every surface — no scope was discovered this lane, so nothing goes to §2a or
> `DECISION_LOG.md`.** Not moved, by design: SOLUTION CHECKER (C&I) and WEAK AREA PRACTICE do not
> mount `QuestionVisualAid` (FIGURE-HONESTY-1) — `[FU-QUESTIONVISUALAID-NOT-ON-SOLUTIONCHECKER-WEAKAREA]`.
> ⚠ A figure-demanding row with NO bound figure (310 remain) still serves on all five surfaces with no
> note; **owner ruling 5 (2026-09-11)** commissions the honest one-line note + exclusion from timed
> draws (Full Mock, Chapter Test) as a small UI lane after FIG-SCI-1. Publishable is unchanged at
> **2,982** — Rule 5 cannot see the binder until PR-3 (figure escape, now the controller's lane per ruling 10) lands.
> ⚠ **Record gap:** the 2026-09-10 CFPQ-FIGURES-1 + BANK-1 arc (`#750` unbound 53 decorative photos;
> `#752` bound 12 Electricity circuits, on trunk as `7eea064c`) left no entry in this tracker. Noted,
> not backfilled.

> **2026-09-10 — SEO / PERF arc (`#745` · `#748` · `#749` · `#751`), trunk `00153896`.**
> **No surface changed state.** This arc was performance and crawlability, not surface delivery.
> What moved is measured behaviour: the topic hub, notes, landing and pricing pages went from a
> **10,617 ms main-thread freeze to 55 ms**; `/app/practice/10/Maths` went **7,172 ms → 2,253 ms**;
> hashed assets are now `immutable`, removing ~18 revalidation round-trips per page load.
> ⚠ **The 26 topic-hub pages remain NOT INDEXABLE** — Google renders the error boundary and the
> **cause is UNKNOWN** after four hypotheses were killed by measurement. See `CURRENT_STATE.md` §2.
**Home:** this file lives at `handoff/SURFACE_TRACKER.md` in the repo (version-controlled, beside CURRENT_STATE). **Trunk at last sync:** `203fb370` (**#601-#604 - WAVE 5C, four PRs / four lanes under a controller + subagent model**: #601 replaced the `App.tsx` blanket ban with targeted routing tests in BOTH overlay gates, where the lane's OWN first-draft guard was a SILENT NO-OP - `not.toThrow()` passed under a nested `<MemoryRouter>` because `App.tsx` wraps `<Routes>` in an `<ErrorBoundary>`, so the app ERROR-PAGES instead of crashing and a throw-assertion cannot tell the difference, caught only by mutation - and which also found QP-OVL's GUARD 3 was a COMMENT, not a check, leaving the propless-`/practice` invariant with ZERO executable coverage repo-wide; #602 shipped the VISIBLE paywall layer (the locked CTA that OPENS THE SHEET rather than doing nothing), disproving its spec's parent list - the four named parents are `useSubscription` CONSUMERS, not `SolutionChecker` render sites, of which there are TWO and none of the four is one - and DECLINING to build the `entitled` prop because a prop CREATES the mount-not-live risk it was meant to solve, since a third render site added later ships un-gated by default; #603 cut 40 defective Section A questions after refuting its own brief WITH A CONTROL - the packs were ALREADY LIVE, so the defective solutions were reaching students, not latent - and then overturned the owner's own remedy by adjudicating all 79 questions to show 48 sound and the defect 100% confined to Section A, separable by a MECHANICAL `section` filter, root cause a solution pool MIS-PAIRED against a question pool (`ME-E07`/`ME-E14` swapped); #604 split the CI gate without trimming it, retaining the full bar deliberately for the wave-closing handoff because a product PR's CI runs against ITS OWN BASE and that docs run is the project's ONLY integration check, and proving `scope:guard` CANNOT go in a CI fast path because it reads the WORKING TREE, so a clean CI checkout measures `inspected=0` and passes forever. THE WAVE'S SUBJECT: EVERY LANE DISPROVED PART OF ITS OWN SPEC, and the three spec errors were the cofounder's, not the lanes'. CONTROLLER ERRORS RECORDED: a non-existent doctrine contradiction reported and retracted; BANK-1 traffic MISROUTED TO CI-DOCS TWICE, the second time carrying an instruction to delete files CI-DOCS was forbidden to touch - IT REFUSED AND PROVED THE MISROUTE, and only the receiving lane stood between that and a destructive cross-lane write; and `[FU-GATE3-SIGNED-OUT-GRADING-FAILS-OPEN]` amplified as a live product hole when it is LATENT and curl-only.) Previous sync: `59ba4da2` (**#579–#582 — WAVE 5A, four PRs / five lanes under a controller + subagent model**: #580 closed the 🛑 P0 by enforcing entitlement on the SERVER for the paid AI endpoints — where ★★ **the spec's §1 was incomplete in a way that would have left the P0 OPEN, because the effective tier is `applyExpiry(repairInterruptedTrial(...))` and NOT the stored `tier` field**, so reading the raw field would have served **every expired trial** *and* **locked out every mid-trial student** at once, and would have re-opened Wave 4's #574 P0 on the server side; ★ its 402 was proven by a **real HTTP POST against the real `index.cjs`** with firebase-admin swapped before `require`, so **no test seam entered production code**, and **denials are never cached** so an upgrade is honoured on the next call; its GATE-1b wiring commit then showed ★★ **43 passing tests that CI had never executed — a grep returning ZERO, with a control on an already-wired sibling in the same before-log**, which is the difference between *"the count changed"* and *"the count changed BECAUSE OF MY EDIT"*; #582 rebuilt the auth door as **one door with a blocking email verification**, ★★ **declining its own spec's §6 because "reduce `SignUpPage` to a thin render" would have DELETED the product's only name capture**, forced deleting 7 guard tests and re-opened PR-B2's one-way-door defect — `App.tsx` diff **ZERO**, **0 of 25 `vi.mock` factories touched**, and ★★ **16 screenshots found two PRE-EXISTING contrast defects invisible to every assertion in the repo** (white-on-white input text; the primary Google button measured `rgb(248,250,252)` on `rgb(255,255,255)`); #581 replaced the `SolutionChecker` blanket ban with targeted tests, finding ★★ **the ban was the ENTIRE protection — nothing anywhere asserted one line of that component's behaviour** — a **strict increase**, not a trade, with 19 mutations ALL RED and ★★★ **M2b proving that renaming a CSS class made a negative assertion go VACUOUS and still pass, caught only by the POSITIVE CONTROL**; and #579 added Dependabot + CodeQL, which ★★ **proved its own spec wrong in BOTH directions** — secret scanning and push protection were **already enabled**, while **Dependabot ALERTS and SECURITY UPDATES** are the ones actually off ⇒ ⚠⚠ **`dependabot.yml` configures VERSION updates only, so #579 delivers routine bumps and NO vulnerability response at all**, and **must not be recorded as closing the supply-chain item.** 🛑🛑 **THE WAVE'S SUBJECT: `MERGED` IS NOT `DEPLOYED`.** GATE-1 merged, **Vercel never built it and Railway did**, and for ~2 hours the server enforced a rule the client had no code to explain — a free student saw the raw string `premium_required` in red, **the exact defect the merged, green, CORRECT §3D was written to prevent.** Caught by **fetching the live bundle and grepping it** (absent from all 65 chunks). ⇒ **two deploy targets build independently from one trunk; a merge confirms neither; confirm by asking the running system, not a dashboard** — ⚠ **Vercel "Redeploy" rebuilds the ORIGINAL commit, not the branch tip**, and branch protection makes **a Deploy Hook the only manual trigger.** ★★ **Its generalisation: every lane proved "a green CI run is evidence only about what it EXECUTED"; this proves the sequel — a merge is evidence only about the REPOSITORY.** ✅ **BOTH owner live-verifies are DONE** — the paywall by a three-way production discrimination with an account-specific `trialEndedAt` proving the gate really read Firestore, and the door end-to-end including that a wrong password creates **no second account**. 🛑 **TWO LAUNCH-BLOCKING items are OPEN and neither was visible to any gate** — the upgrade modal **sells four RETIRED surfaces to a student being asked ₹599** (fix belongs in GATE-2's spec, not a separate lane), and the verification mail **lands in Spam on a BLOCKING gate** (owner/DNS work, not an agent lane).) Previous sync: `fcdbfa65` (**#566–#575 — WAVE 4, ten PRs under a controller + subagent model**: #566 stated the founding offer on the sign-in surface — where ★ **the load-bearing part was the MOBILE MIRROR**, because the live `Login.tsx` hides the entire brand panel below 1024px while the prototype's split collapses to one column, so the spec's fallback **would have been invisible to every phone student**, and ★★ *the prototype is not the product — it is authoritative when a lane INVENTS visual language and wrong when a lane must MATCH it*; #567 wrote the `MONTHLY_INLINE` hard gate into `NEXT_ACTION.md`, finding ★ **a second, independent way the trap fires — `pricing.ts`'s own doc comment on that constant claims "this one line is the entire switch" and it is FALSE**; #568 restored GUARD-2, wiring two acceptance suites that CI had **never run** and fixing a boundary auditor that kept a **stale private copy of `classifyFile` missing four lanes** — ★ *the blind spot did not merely hide the stale copy, it hid its magnitude: 158 tracked files unclassified* — and its log now **names its subject**, `tracked=1715 outside_anchor=334`; #569 gave a zero-attempt student a first-session start card on both Home pages with ★ **TRI-STATE hydration, never boolean**, so the card can appear only after a completed read returning zero rows, and ★★ *a test proves the code works; a CHUNK proves it ships* — the CI log carried both the suite line and the emitted `FirstSession` asset; #570 cleared **616 legacy mojibake lines in `handoff/` down to 8**, and ★★ **its first blanket pass destroyed 8 DELIBERATE SPECIMENS quoted inside lessons about mojibake — the lesson was destroyed by the repair — and the same agent caught and reversed it before pushing**; #571 swept the cwd-frame blind spot out of every ops gate and made `check:mojibake` **SCOPED**, where ★★★ **it was told to write an ENFORCE-list and wrote a one-entry EXEMPT list instead, so a new top-level tree defaults to ENFORCED — it fails safe** — under the ruling that ★★ *mojibake is a DEFECT in product text and a legitimate SUBJECT in documentation about mojibake, and a gate that cannot tell those apart is not detecting a bug, it is banning a character*; #572 corrected `CLAUDE.md`'s stale suite count in **exactly one line**, where ★★ **the file already contradicted itself fifteen lines apart and the correct line was documenting its own past staleness**; #573 merged the duplicate Home cards, removed a redundant mobile "Signed in" pill and deleted a search placeholder that **lied about what it returns**, and ★★★ **caught its own predecessor faking evidence — the prior session's "with-attempts" screenshots were the same state photographed twice**; #574 fixed a 🛑 **launch-blocking P0 in which every new student's trial downgraded to free during its own activation** — `serverTimestamp()` is a sentinel and `snap.data()` materialised it as `null`, so ★★ *the defect was the CLIENT evaluating a correct rule before the proof could exist, and no rules test could ever have caught it*; and #575 fixed a 🛑 **live mobile crash (React #310)** caused by a `useState` below an early return, where ★★ **the real variable was PERSISTED SESSION, not email vs phone and not viewport** — *"a student with cleared site data never crossed it … that is why clearing site data 'fixed' it and why 1082 green tests never saw it: every one of them starts from clean state."* ★★ **THE WAVE'S SUBJECT IS ONE FINDING WITH FOUR INSTANCES:** `check:mojibake` blind to `handoff/`, two acceptance suites CI never ran, `react-hooks/rules-of-hooks` reporting "0 violations" while running nothing, and a GitHub branch ruleset that was Active with "Block force pushes" enabled and **exempted the only person who could trigger it** ⇒ **a check that cannot be shown to have looked, and to be capable of failing, is not coverage — it is the APPEARANCE of coverage, which is worse, because it stops anyone looking**, and **a protection with a bypass is only as strong as its bypass list.** ⚠ **A force push from the shared checkout dropped #564 and #565 mid-wave**; #565 re-landed as #568 and **#564's content was restored in full by #566's squash, verified whole on trunk.** ⚠ **TWO owner live-verifies are OWED**, and for #575 only one path proves it — mobile `/browse` as a returning student **without clearing site data**.) Previous sync: `25e995a7` (**#557–#563 — WAVE 3, four lanes under a controller + subagent model**: #557 put a one-time phone-linking nudge on both Home pages — ★★ after proving the returning-session signal the spec assumed existed **does not exist**, by enumerating ~170 `lazytopper.*` keys and tracing every candidate to its **writer**; #558 replaced the grader's blanket FORBIDDEN ban with 32 targeted tests in **both** gates (`checkSolution.cjs` byte-identical to trunk), because ★ *a lift verified in only one gate leaves the other silently protecting nothing*, and ★★ its one mutation that ran GREEN turned out to be **the mutation's bug, not the test's** — the anchor exists twice at different indentation and patched the wrong near-duplicate grader; #559 constrained grader output with `responseSchema` — **THREE parsers ⇒ THREE schemas**, with Schema C deliberately not requiring `annotatedSteps` because reusing Schema A **would have forced the model to fabricate steps for an unreadable answer**, and `mistakeType` **nullable with no enum** because a forced value would have made **Mistake Intelligence learn from noise** — owner LIVE-VERIFIED, including the null path; #560 made `scope:guard` see the whole repo — it ran with `cwd=lazytopper`, so an entire **new top-level directory was invisible**, and ★ *a self-check asserted against its own input is a tautology*; its new zero-match meta-assertion immediately caught a ceiling check **passing with count = 0**; #561 + #563 closed **all three** client-side routes to free premium — Firestore, localStorage and a **forged trial** nobody had counted — under one principle: ★★ **entitlement must derive from data the client cannot forge**, so the trial's START is a server timestamp the rules pin and its END is **derived, never stored**; #562 deleted the retired `pages/Home.tsx` and the dead AI learning path, where ★★ *a deadness analysis that enumerates only the fixtures you expected is not an enumeration* — a pricing guard asserted the price walk **reaches** that file and would have gone CI-red. ★★ **THE WAVE'S LESSON SITS BELOW EVERY GATE THIS PROJECT OWNS:** merging #561 did **not** deploy it — a `firestore:rules` deploy from the shared checkout re-shipped **six-commit-stale** rules and printed `Deploy complete!`; **the two-word difference between `skipping upload` and `uploading rules` is the whole signal**, and a lane whose outcome depends on a deploy now **closes on the DEPLOYED state, never the MERGED state**. Rules are deployed and **read back from the Firebase Console**. ⚠ **The honest limit:** the API server checks **rate limits, not plan**, so paid features are protected **IN THE UI** — which is not the claim “paid features are protected.” **ONE owner live-verify remains OWED** — `hasPhoneLinked` against a real phone-linked account.) Previous sync: `e8b15735` (**#546–#552 - WAVE 2, LANES A + B**: #546 closed the api-server front door — a bare `app.use(cors())` in front of both entry points on the service Railway actually runs — with a **missing Origin allowed unconditionally**, because the Vercel rewrite is server-side and real production traffic arrives without one; ★★ **a CORS refusal is header OMISSION, not a block**, so `cb(null,false)` still returns 200 and it is `cb(new Error())` that 500s every caller; ★★ **an unobservable rule is untestable** — `cb(null,true)` with no origin to reflect emits no header at all, byte-identical to a refusal, so the no-Origin case answers `"*"`; helmet with CSP off (it governs nothing where no document is served) and **HSTS off**, measured at a full year with `includeSubDomains` and pinnable onto the apex domain through the rewrite; ★ **it also added the first CI gates `artifacts/api-server` has ever had** — before it, the only thing catching a type error in the production front door was the Railway deploy. #547 restored a grader protection that had **never been in force**: both C&I gates listed `checkSolution.cjs` without the `lazytopper/` prefix against an exact-membership check fed repo-root-relative paths, ★★ **proven by CONTROL CASE** — a commit that really did modify the grader passed both gates printing `ok FORBIDDEN: ... shows zero changes` at 91/91 and 31/31, so the gate did not fail to notice, it *asserted the file was untouched*; ★★ **`FORBIDDEN(wired)` proves MEMBERSHIP, not MATCHABILITY**, and the new filesystem-only `FORBIDDEN(path)` loop cannot skip. #549 gave the token telemetry a reader — `snapshot()` and `getTokenTelemetry()` had **no caller anywhere in the repo**, so #540 measured into a void from the day it merged; the endpoint reports the rate-limit counters **including `anonKey`** because a diagnostic with no reader is not a diagnostic, and ★★ **its own test caught a real bug**: reusing the Gemini call-class list for the limiter aggregation silently dropped `rate_limit.hard_block.anonymous`, the signed-out lockout counter, i.e. exactly the number the diagnostic exists to surface. #548/#550/#551 published founding+list pricing from one constant, made the sign-up name REQUIRED (the one-way door), and made phone sign-up reachable — where ★★ **a fix that cannot be shown to change behaviour is not a fix**: the brief's "use a distinct container id" would have done nothing, because `initPhoneRecaptcha` early-returned and ignored the container argument entirely. #552 was a **★ LAUNCH BLOCKER** — the client never sent `X-Lazytopper-Uid`, so every signed-in student was rate-limited as anonymous at 3/day, sharing one bucket with everyone behind the same IP; ★★ **it defeated four PRs of rate limiting that were each individually green, because the gap was BETWEEN two correct halves**, and ★★ **it was a RECURRENCE** of `[FU-XUSERID-PROXY-STRIP]`, fixed in `dbSyncService` only and closed. **★ `[FU-TELEMETRY-NO-READ-PATH]` is CLOSED and the efficiency tier is UNBLOCKED.** **FOUR owner live-verifies are OWED** — see `NEXT_ACTION.md`; A3 and B4 are settled by a single curl.)



## 2026-08-27 — WAVE MI-INTEGRITY-10 (docs-only lane `HANDOFF-MI10`, **FOUR PRs ALREADY ON TRUNK**). **TWO CELLS MOVE ON TRUNK, AND ONE OF THEM MOVES ON OWNER LIVE-VERIFY RATHER THAN ON CODE EVIDENCE.**

**`2026-08-27`** · **Re-derived at commit time: trunk is `f07f33ceed9fc8ad10bd7a7c43e7d385470cb289`** (`#708` merged mid-lane, `cofounder-skill/` only; this lane based at `#707` `02fa7c0a`). **Re-derive it again before acting — this is a status claim.** The header at
the top of this file still reads `203fb370` (Wave 5C) — now **seventeen** handoffs behind. ★ **Left as
it stands, for the same reason as the last sixteen times.** Advancing a sync header over a matrix
nobody re-reviewed would make the header **evidence of a review that never happened.** **The lag is
recorded here instead**, where a reader meets it before trusting the matrix.

> ⚠ **PROVENANCE.** The MERGES below are **HANDOFF-VERIFIED** by command. The BEHAVIOUR in each cell
> is **OWNER-VERIFIED** (live, against the real deployment) or **LANE-REPORTED** as marked — **a docs
> lane cannot verify a code claim.**
> ⛔ **THIS PR ITSELF MOVES NO SURFACE.** It is `handoff/`-only, seven files, zero product files. The
> cells below moved on trunk in `#704` and `#706` **before** this record was written.

### ✅ CELL 1 — QUICK PRACTICE, the objective mark — **A CORRECT ANSWER SCORED `0/1` → SCORES `1/1`**

**Scope: Settling → Settling.** **`#706` / `2b7446b5`.** *(Root cause LANE-REPORTED and
SCOUT-REPORTED; the defect and the fix both **OWNER-VERIFIED live**.)*

⛔ **THE STUDENT'S ANSWER WAS NEVER SENT TO THE THING THAT MARKS IT.** `buildBatchQuestionInput` never
forwarded `pickedOption`, the worksheet grade-request type had **no field for it**, and the prompt
never told the model the question was an MCQ — so `finalAnswerCorrect` **judged the working.** A
correct MCQ with one flawed working line rendered **`0 / 1`**, and the same scorecard showed
*"Correct · 1 mark"* in its summary. ★★★ **Printed directly above the zero: *"Whole mark or nothing
— MCQs are never step-marked."*** ⇒ **The invariant was rendered to the student on the same screen it
was being violated on.**

**THE FIX HAS TWO HALVES AND BOTH ARE LOAD-BEARING:** the pick is **forwarded** (so the diagnosis is
about the right thing), **and the mark now comes from a LOCAL numeric compare** that did not
previously exist anywhere in the product. ⚠ **It was injected at the join BEFORE any renderer, and at
the Mistake-Intelligence write path too** — *"a correct screen over a corrupt store is worse than a
visible defect, because nothing would ever have shown it."*

**LIVE-VERIFY, OWNER-EXECUTED:** **A** correct option + flawed working ⇒ **`1/1`, summary and graded
answer AGREE**, diagnosis still shown · **D** wrong option + correct-looking working ⇒ **`0`.**

### ✅ CELL 2 — CHECK & IMPROVE — **DOES NOT MOVE, AND THAT IS THE RESULT**

**Scope: unchanged.** *(OWNER-VERIFIED live.)* **`#704` did not regress and `#706` did not reach it.**
★ **This cell is recorded as a MOVE-FREE cell deliberately, not omitted**, because it was the
must-not-change surface of the wave and its stillness is what was tested. **Live-verify B: same
paper, UNCHANGED.** ★ **And an independent gate the lane did not write — `test:ci:convergence`,
124/124 — asserted the same thing.**

### ⚠⚠ CELL 3 — the UNGRADED COPY on every surface that can produce it — **A NEW STUDENT-FACING DEFECT, FOUND BY THE LIVE-VERIFY, NOT FIXED**

**Scope: Settling.** **NO PR. `[FU-UNGRADED-COPY-CONFLATES-UNREADABLE-WITH-NO-PICK]`.**
*(OWNER-VERIFIED live, test C.)*

**The behaviour is RIGHT** — honest-ungraded, nothing scored 0, exactly as ruled. **THE WORDS ARE
FALSE:** *"Your working did not come back readable"* when the working **was readable and had been
saved**, and only **the option tap** was missing. ⇒ **ONE STRING COVERS TWO STATES.** ⇒ ⚠⚠ **A student
who wrote a fine solution is told their HANDWRITING failed, and will rewrite the solution instead of
tapping the answer.** ⇒ **This cell is OPEN and belongs to Lane B.**

### ⚠ CELL 4 — CHAPTER TEST / FULL MOCK objective marking — **RE-CLASSIFIED BY MEASUREMENT: NOT BROKEN THE SAME WAY**

**Scope: unchanged. No PR.** *(LANE-REPORTED, owner-ratified — the owner RETRACTED his own earlier
framing.)* **They score objectives LOCALLY at submit and deliberately never send them.** ⇒ ★★ **That
is the pattern Quick Practice was made to adopt. QP WAS THE DEVIANT; SENDING THEM WOULD BE A
REGRESSION.** ⚠ **Their real exposure is P7 — the discarded `resolved` flag — NOT the mark.**
**Live-verify E: Chapter Test MCQ, no option tapped ⇒ `0/1`, as predicted.** ⇒ **P7 is REAL on the
local-scoring surfaces, MEASURED rather than argued.**

### ⬜ NO OTHER CELL MOVES — **stated plainly, per `CLAUDE.md` §10**

**Worksheet · C&I single · C&I multi · Topic Hub · Me/Progress · the tutor · the bank · the auth door
· pricing · DPDP:** **no movement this wave.** ⚠ **Worksheet, C&I single and C&I multi are not merely
unmoved — they are STRUCTURALLY EXCLUDED from `#706` by construction: there is NO UI-RECORDED PICK on
them, because the answer lives in an upload.** ⇒ **"Forward the chosen option" is inapplicable to
them, and a rule that does not say so commissions an impossible fix.**

### ⚠ §2a — SCOPE DISCOVERED THIS WAVE *(logged in `DECISION_LOG.md`, per `CLAUDE.md` §10)*

1. **The `CLAUDE.md` §4a applicability carve-out was ruled and never landed** —
   `[FU-CLAUDEMD-S4A-APPLICABILITY-CARVEOUT-NOT-LANDED]`. **HANDOFF-VERIFIED at `02fa7c0a`, RE-VERIFIED at `f07f33ce`, with a
   positive control.** ⇒ **The rule that governs how this tracker's grading cells are judged is on
   trunk in a form its own author says is wrong.** **Owner rules who fixes it.**
2. **`[FU-MOBILE-QP-UNBUILT]` — Quick Practice does not exist on mobile at all.**
   `MobileAppPracticePage.tsx` is a **25-line stub ("Task #437")**. ⇒ **Every Quick Practice cell in
   this tracker, for the whole arc, describes DESKTOP ONLY.** ★ **That is a scope discovery about
   every past row, not only this one.**
3. **Lane B's surface reaches FOUR sites, not two** — `resolved` discarded at
   `checkSolution.cjs:1613` and `:2078`, the false sentence **DUPLICATED** at `PracticePage.tsx:2702`
   and `gradedAnswerAssembly.ts:237-238`. ⇒ **A renderer-only fix gives correct words over destroyed
   data; a call-sites-only fix gives fixed data under false words.**

### ⚠ ONE MEASUREMENT DISCIPLINE THIS WAVE ADDS TO HOW THIS TRACKER SHOULD BE READ

★★★ **NOT ONE CELL ABOVE MOVED BECAUSE OF A GATE.** The `0/1`, the false copy, and the Chapter Test
`0/1` were **all found by the owner using the product** — and **test E was found on a surface the fix
did not touch.** ⇒ **A green matrix is evidence about what was EXECUTED, never about what a student
sees.** **This tracker's cells flip on `gh` / `git` and on live-verify — never on a close-out.**

---

## 2026-08-25 — WAVE MI-INTEGRITY-3 (docs-only lane `HANDOFF-MI9`, **FOUR PRs ALREADY ON TRUNK**). **FOUR CELLS MOVE ON TRUNK — and all four had moved BEFORE this record was written.**

**`2026-08-25`** · **Re-derived: trunk is `65b6c0e2b1973d4042a383931a25d66c9330b95c`, and it did NOT
move during this wave.** The header at the top of this file still reads `203fb370` (Wave 5C) — now
**sixteen** handoffs behind. ★ **Left as it stands, for the same reason as the last fifteen times.**
Advancing a sync header over a matrix nobody re-reviewed would make the header evidence of a review
that never happened. **The lag is recorded here instead**, where a reader meets it before trusting
the matrix.

> ⚠⚠ **THE CELLS BELOW MOVED ON TRUNK BEFORE ANY HANDOFF SAID SO.** `#699` (`f34c395b`), `#700`
> (`ec97f743`), `#701` (`c587a4ae`) and `#702` (`29220c44`) are **ALL ON TRUNK**, verified by this
> lane with `git log --oneline f75e8356..65b6c0e2`. **HANDOFF-VERIFIED.**
> ⛔ **AND THE RECORD ACTIVELY CONTRADICTED THEM**: `CURRENT_STATE.md` carried these lanes as
> *"awaiting owner commit + push"*, *"HOLD"* and *"blocked on 3 owner rulings"*. ⇒ ★★ **A stale cell
> that says "pending" is more dangerous than a missing one — it answers the question wrongly instead
> of prompting a check.** **Never flip a cell on a close-out. Flip it on `gh`/`git`.**
> ⚠ **PROVENANCE: the MERGES are HANDOFF-VERIFIED by command. The BEHAVIOUR described in each cell is
> LANE-REPORTED / OWNER-VERIFIED as marked — a docs lane cannot verify a code claim.**

### ✅ CELL 1 — WEAK AREAS (MI + the parent-visible surface) — **SATURATED CONSTANT → EVIDENCE-GATED**

**Scope: Settling → Settling.** **`#699` / `f34c395b`.** *(OWNER-VERIFIED from the live surface;
merge HANDOFF-VERIFIED.)*

⛔ **THIS SURFACE WAS LIVE, GREEN AND WRONG FOR EVERY STUDENT SIMULTANEOUSLY.** Every chapter qualified
as a weakness for every student, permanently: a **brand-new** student scored **45**, and a student with
a **PERFECT RECORD still scored 30**, against a threshold of **5**. The cause was that **a retired
system's silence was scored as ignorance** — absence of a mastery signal read as evidence of weakness.
⚠ **Parents saw this too.**

★★ **THE CLASSIFICATION LESSON, CARRIED FORWARD:** this was **never a dormancy**. It was **live code
with a saturated input**. **A surface that shows the same thing for every student is not dead code —
and the two must never be recorded as the same thing.** ⇒ **Nobody could have live-verified any
weak-area-dependent lane by looking at this surface while it was saturated.**

### ✅ CELL 2 — MISTAKE INTELLIGENCE INTAKE — **FILTERED BY MARKS LOST → ADMITTED ON MISTAKE TYPE**

**Scope: Settling → Settling.** **`#700` / `ec97f743`.** *(LANE-REPORTED; merge HANDOFF-VERIFIED.)*

**A diagnosed mistake now enters MI on its TYPE, not on whether it cost marks.** So **a right answer
reached by broken reasoning is now visible** to MI and to the tutor that reads MI.

⚠ **AND THE UPSTREAM DEFECT WAS WORSE THAN THE FILTER:** for objective questions `stepDetails` was
**ALWAYS EMPTY — right and wrong alike.** ⇒ ★ **There was nothing for the filter to admit in the first
place. A filter fix on an empty input would have measured as "no change" and been read as "no effect".**

### ✅ CELL 3 — GRADER: DEPARTURE AND SELF-CORRECTION — **PUNISHED → CREDITED, AND EXPLAINED**

**Scope: Settling → Settling.** **`#701` / `c587a4ae`.** *(LANE-REPORTED; merge HANDOFF-VERIFIED.)*

**A student who loses marks is told WHY**, and **a student who catches their own slip KEEPS the marks
for it.** The departure step is counted under its own type rather than collapsing into the general
deduction. ⛔ **Before this, the product had been PUNISHING SELF-CORRECTION** — the single most
teachable behaviour a student can show.

### ✅ CELL 4 — GRADER MEASURABILITY (the eval harness) — **DRIFTING COPY → PARITY BY IMPORT**

**Scope: Settling → Settling.** **`#702` / `29220c44`.** *(LANE-REPORTED; merge HANDOFF-VERIFIED.)*

The eval harness now **sends the prompt production sends**, and carries **16 rules where it had 8** —
with **ten arriving by IMPORT rather than by copy.** ⇒ ★★ **This is the structural fix, not the count:
an imported rule cannot drift from the grader by transcription, which is exactly how the original
eight diverged.** ⚠ **The rules still carried by copy remain the drift surface and must be named in
any future eval lane** — *"the grader can be measured"* is true only for the imported set.

### ⬜ NO OTHER CELL MOVES

**This was a docs-only PR. It moved no surface itself.** The four cells above moved on **trunk**, by
the four product PRs named, before this record existed. **No scope was discovered by this lane**, so
no surface's Scope value changes and nothing is added to §2a.

## 2026-08-24 — WAVE MI-INTEGRITY-7 + WAVE MI-INTEGRITY-8 (nine units, three controllers, **FOUR PRs MERGED**). **THREE CELLS MOVE ON TRUNK — and one of them is the surface MI-6 recorded as never built.**

**`2026-08-24`** · **Re-derived: trunk is `deddf595da87f3f5ef871ac3473c0925d5ddd93a`, and it moved
FOUR times across these two waves** (`fd85835e` → `6260db7c` → `f75e8356` → `deddf595`). The header at
the top of this file still reads `203fb370` (Wave 5C) — now **fifteen** handoffs behind.
★ **Left as it stands, for the same reason as the last fourteen times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the current
trunk, and it has not.** The header would then be evidence of a review that never happened. **The lag
is recorded here instead**, where a reader meets it before trusting the matrix.

> ✅ **UNLIKE THE LAST TWO WAVES, THINGS MERGED.** `#694` (`fd85835e`), `#695` (`6260db7c`), `#696`
> (`f75e8356`) and `#697` (`deddf595`) are **ALL ON TRUNK**, each verified by this lane with
> `gh pr view <n> --json mergeCommit` **and** `git log --oneline -- <path>`.
> ⚠⚠ **THAT VERIFICATION WAS NECESSARY, NOT CEREMONIAL: Controller A's own close-out says *"NOTHING OF
> MINE IS ON TRUNK"* and lists A3 as `NOT PUSHED`. BOTH ITS PRs MERGED.** ⇒ ★ **Never flip a cell on
> a close-out. Flip it on `gh`/`git`.**

### ✅ CELL 1 — the GRADED ANSWER SHEET on CHAPTER TEST and FULL MOCK — **NOT BUILT → BUILT AND ON TRUNK**

**Scope: Settling → Settling.** **`#696` / `f75e8356`.** *(LANE-REPORTED, screenshot-verified; merge
HANDOFF-VERIFIED.)*

⚠ **THE PREVIOUS ENTRY RE-CLASSIFIED THIS CELL AS *"NOT A REGRESSION — IT WAS NEVER BUILT."* THAT WAS
CORRECT, AND IT IS NOW BUILT.**

**WHAT THE STUDENT GETS TODAY, ON TRUNK:**
- ✅ **A per-step block on the scorecard** — their own working, the marks earned per step, and the
  per-step annotations.
- ✅ **The read-sheet action stops dead-ending.** Before, the most prominent button on the scorecard
  **closed the panel and showed nothing**, dropping the student into a card whose only action was
  *"View scorecard"* — a loop with no way out. **Touched at `ChapterTestPage.tsx:809` and
  `FullMockPage.tsx:1265`.**
- ✅ **The marks they had already earned reach the screen.** They existed and were **discarded one
  function short of it.**

⚠ **WHAT DID NOT MOVE, AND IT IS DELIBERATE:** the **two Check & Improve sites were LEFT UNTOUCHED**,
because on that surface `setScorecardOpen(false)` is **deliberate dismiss-to-reveal, with a comment in
the source saying so.** ★★ **The call was named as the defect in our own spec and it is not one —
the owner corrected his own framing on the lane's evidence.** `[FU-READSHEET-FOUR-SITES-TWO-SEMANTICS]`

⚠⚠ **AND THE COST, WHICH OWNER RULING FORBIDS SMOOTHING:** **this cell moved by shipping a THIRD
component over ONE shape**, so the convergence debt `[FU-READ-SHEET-TWO-PATTERNS]` is **LARGER after
this wave than before it.** ★ **CHOSEN, NOT OVERLOOKED.**

### ✅ CELL 2 — QUICK PRACTICE — **MOVES ON THREE COUNTS, AND ONE OF THEM WAS LIVE NONSENSE**

**Scope: Settling → Settling.** **`#697` / `deddf595`.** *(LANE-REPORTED, 12/12 screenshots at
1440/1023/390/360, two verified BY EYE; merge HANDOFF-VERIFIED.)*

- ✅ **THE GRADED COUNT IS HONEST.** A 6-of-10 session no longer claims *"10 of 10 graded"* — **a
  sentence that asserted work the student never did.**
- ✅ **A CORRECT ANSWER IS NO LONGER TOLD WHERE ITS MARK WENT.** A **2/2** answer was rendering
  *"Where the mark went: **Fully correct.**"*, **twice on Q1.** ⚠ **THIS WAS LIVE ON QUICK PRACTICE,
  not latent.**
- ✅ **THE STEP BLOCK ARRIVES HERE TOO — for the cost of TWO BOOLEANS.** ★ **`gradedAnswerAssembly.ts`
  is NOT in this PR's diff** — reuse proven by absence.

> ★★★ **READ THIS BEFORE TRUSTING ANY CELL IN THIS TRACKER THAT WAS FLIPPED ON A GREEN SUITE.**
> **All four `PracticePage` suites were 35/35 green BEFORE AND AFTER this fix.** **Nothing in the repo
> pinned Quick Practice's `lostDetail` source or its step block.** ⇒ **THE ENTIRE EXISTING SUITE WAS
> INDIFFERENT TO A DEFECT A STUDENT COULD SEE**, and it took a screenshot to find it — **the second
> time in these two waves.** ★★ **A FIX REMOVES A DEFECT; CLOSING THE HOLE REMOVES THE REASON IT
> SURVIVED** — the lane added the five assertions that would have caught it.

### ✅ CELL 3 — the GRADER (`lazytopper/server/routes/checkSolution.cjs` + `server/eval/graderEval.cjs`) — **TWO REAL MOVES**

**Scope: Settling → Settling.** **`#694` / `fd85835e` and `#695` / `6260db7c`.** *(LANE-REPORTED;
merges HANDOFF-VERIFIED.)*

- ✅ **THE GRADER CANNOT INVENT A MARK DURING A CREDENTIAL OUTAGE.** The two grading stub sites now
  return **HTTP 503** rather than a fabricated grade, and **the CI gate that REQUIRED the fabrication
  now forbids it.**
- ✅ **THE EVAL HARNESS STOPPED MARKING A PAPER THE PRODUCT NO LONGER SETS.** Three drifts closed —
  the sharpest emitted a `"Final answer:"` header on **both** branches of its scheme ternary where the
  shipped path emits an empty string ⇒ **every scheme-absent score was inflated by construction, and
  scheme-absent is Check & Improve, the product's primary surface.**

⚠⚠⚠ **THE SEVERITY THAT MUST TRAVEL WITH THIS CELL:** **losing `AI_PROVIDER` alone, with a perfectly
valid API key present, flipped production into fabricating grades — HTTP 200, a fabricated 70%, an
invented sentence about a student's own working, an invented presentation mistake, all flowing into
Mistake Intelligence, the store the tutor reads.** ⇒ ★★★ **ONE ENVIRONMENT VARIABLE WAS THE WHOLE
DISTANCE BETWEEN THIS PRODUCT AND INVENTING MARKS FOR CHILDREN.**
⚠ **THE OWNER LIVE-VERIFY IS OWED AND ITS METHOD IS PART OF THE CHECK: UNSET THE VARIABLE AND RESTART.
Revoking a key at runtime tests the wrong thing and returns a clean result that means nothing.**
**Until that runs, this cell does not go green.**

### ⚠⚠⚠ CELL 4 — `/daily-mix` — **SEVERED PAGE, LIVE BUTTONS. A CELL THIS TRACKER HAD NOT RECORDED AT ALL.**

**Scope: UNTRACKED → flagged.** *(Controller C, MI-RECOVERY-SCOUT. LANE-REPORTED via C; not
re-measured by the handoff lane. Added by amendment 2026-08-24.)*

> **SIX live clickable navigations to a page with no Route** — `Dashboard.tsx:314` · `:317` · `:323`
> · `:665` · `:738` · `DailyMixPreview.tsx:36`, against `App.tsx:1027-1030`. **A student clicks and
> the catch-all bounces them home.** ★★★ **THE PAGE WAS SEVERED; THE BUTTONS WERE NOT.**

⚠ **This is live on trunk today, it is student-facing, and it belongs to no lane and no spec.**
⚠ **Its knock-on is CELL 5's root cause:** the severed page was the **sole writer of mastery**
(`DailyMixPage.tsx:102-103`), which is why the weak-area list is saturated — **and why
`[FU-MASTERY-REPLAY-CYCLE]` replays a closed cycle fed only by a page nobody can reach.**

> ★★ **THE LESSON FOR THIS TRACKER: SEVERING A ROUTE IS NOT RETIRING A SURFACE.** The route died, the
> entry points lived, and the data it alone produced went quietly missing — **and the tracker recorded
> none of the three.** A retirement cell should name the route, its entry points, and its outputs.


### ⛔ THE TAXONOMY CELL — **DOES NOT MOVE, AND THE REASON IS NOT "NOBODY GOT TO IT"**

**`U3 TAXONOMY-3BUCKET` is specified (`15547 / 5D4DC3B95304`), repaired on four defects, and NOT
BUILT.** It was stopped by a **hard collision with Controller C on its own primary target** —
`mistakeIntelligence.ts` is both C's `MI-INTAKE-FILTER` target (`:147`) and U3's weak-area bridge
(`:272`). **⚖ OWNER-RULED: `MI-INTAKE-FILTER` merges FIRST, then U3, NOT merged into one lane.**

⚠⚠ **AND A WARNING ABOUT HOW THIS CELL WILL LOOK WHEN IT DOES MOVE — CARRY IT IN THESE WORDS OR A
READER TAKES AN INERT SURFACE FOR A FAILED LANE:** **re-partitioning will NOT change which topics a
student is told they are weak at.** ⚠⚠ **MEASURED, corrected before merge from Controller C's
close-out; the figures first written here were relayed and were understated.** The gate is
**`confidenceScore > 5` at `weakAreaAggregator.ts:161`** — **the owner's line numbers were ALL ONE
LOW** — **THREE OF SIX** clauses fire on **ABSENCE**, and ⚠ **the writer is NOT absent: it is
`DailyMixPage.tsx:102-103`, a page with NO ROUTE** (`App.tsx:1027-1030`, severed). **A NEW student
scores 45; a PERFECT-RECORD student scores 30, against a threshold of 5.** ⇒ **ALL 26 CHAPTERS
QUALIFY FOR EVERY STUDENT, PERMANENTLY.**
★ **U3 is NOT wrong** — nine consumer files and three student-facing headings still matter —
⚠ **but NOBODY MAY LIVE-VERIFY U3 BY LOOKING AT THE WEAK-AREA LIST**, in either direction.
⚠⚠ **AND THIS TRACKER MUST RECORD WHO SEES IT: `server/routes/share.cjs:128` serves the weak-area
list into the SHARED PARENT REPORT.** **PARENTS SEE IT** — a fifth consumer, **invisible to any
`src/`-scoped search.**

★★ **A DISTINCTION THIS TRACKER MUST NOT BLUR:** **that is a SATURATION, not a dormancy.** A dormant
surface is code that never runs. **This is live code with a saturated input** — it runs, and it
returns the same answer for everyone. **They look identical from the screen and they are fixed by
different work.**

### CELLS NOT MOVED, AND SAID SO EXPLICITLY

- **Me/Progress** — untouched. ⚠ **It still renders TWO taxonomy headings, one of them *"Careless
  mark-loss — not a weakness"*, and U3's three-bucket routing would send `presentation` into weak
  areas beneath a heading saying it is not one.** **The split-brain in the COPY layer, invisible to
  every data-level test.**
- **Worksheet** — untouched by these waves. **`[FU-SHEET-DORMANT-NO-CONSUMER]` stays open**: `#682` is
  on trunk, but **on trunk is not triggered** — the wiring still needs `aiClient.ts` and
  `DesktopCheckImprovePage.tsx`.
- **Check & Improve** — deliberately frozen by owner ruling for the duration of these waves. **Its two
  read-sheet sites were left untouched on evidence, not by omission.**
- **Everything else** — no movement.

### ⚠ ONE MEASUREMENT DISCIPLINE THESE WAVES ADD TO HOW THIS TRACKER SHOULD BE READ

**Two cells above moved on defects that every automated gate in this repository was green on.** ⇒
★★★ **A GREEN SUITE IS NOT EVIDENCE ABOUT WHAT A STUDENT SEES. IT IS EVIDENCE ABOUT WHAT SOMEONE
THOUGHT TO ASSERT.** A cell flipped on assertions alone carries that limit, and this tracker should
say so wherever a screenshot was not taken.


## 2026-08-20 — WAVE MI-INTEGRITY-6 (four units, ONE PR, and it is a DRAFT). **NO SURFACE MOVES ON TRUNK. TWO SURFACES ARE RE-CLASSIFIED BY MEASUREMENT, AND ONE OF THEM WAS NEVER BUILT AT ALL.**

**`2026-08-20`** · **Re-derived: trunk is `62078cb8`, and it did NOT move during this wave.** The header
at the top of this file still reads `203fb370` (Wave 5C) — now **fourteen** handoffs behind.
★ **Left as it stands, for the same reason as the last thirteen times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the current
trunk, and it has not.** The header would then be evidence of a review that never happened. **The lag is
recorded here instead**, where a reader meets it before trusting the matrix.

> ⚠⚠ **READ THIS BEFORE FLIPPING ANY CELL FROM THIS WAVE: NOTHING MERGED.** The wave's only PR, `#690`,
> **is a DRAFT and is not on trunk as of 2026-08-20.** ★ **Re-derive with `gh pr view 690`.**
> **No cell is flipped to shipped on the strength of a draft.** The two entries below are
> **RE-CLASSIFICATIONS OF WHAT IS ALREADY THERE** — corrections to what this tracker believed, not
> movement.

### ⏸ CELL 1 — the GRADER (`lazytopper/server/routes/checkSolution.cjs`) — **NO MOVEMENT ON TRUNK. THE ACCEPTANCE TEST MOVED INSTEAD.**

**Scope: Settling → still Settling.** ⚠ **The previous entry recorded the acceptance test as IN
PROGRESS. It is COMPLETE: 6 of 8 PASS.** *(OWNER-VERIFIED.)*

**WHAT THE STUDENT ACTUALLY GETS TODAY, ON TRUNK, UNCHANGED BY THIS WAVE:**
- ✅ **The departure behaviour works.** Test 1 passed on the real paper: **the departure fired, the
  steps below it were zeroed, and the coaching line NAMED it.** ★★★ **The paper that started this arc
  now grades the way the owner would.**
- ✅ **The taxonomy works.** Three uploads of one question returned **CONCEPTUAL / CALCULATION /
  PRESENTATION**. Tests 3-7 pass.
- ⚠ **TWO THINGS ARE STILL WRONG FOR A STUDENT, BOTH ON PATH B (the structured/multi-question path):**
  **8b** — a `+1` awarded for *"Write the balanced chemical equation"* against a wrong half coefficient,
  **with the correct model answer rendered beside it**; and **8a** — the right deduction with the wrong
  classification.
- ⇒ ⚠⚠ **"THE GRADER IS FIXED" IS A CLAIM ABOUT PATH A ONLY.** Both remaining defects are inside the
  draft `#690`, **which is not on trunk.**

**WHAT WOULD MOVE THIS CELL:** `#690` merging **and** the corrected three-paper chemistry live-verify
passing. ★ **The 8b re-run is the decisive test**, and per the lane's own honesty **it is the only
instrument that can settle whether the mark changes** — a prompt edit is not a behaviour proof.

### ⚠⚠ CELL 2 — the GRADED ANSWER SHEET on CHAPTER TEST and FULL MOCK — **RE-CLASSIFIED: NOT A REGRESSION. IT WAS NEVER BUILT.**

**Scope: → SETTLING, and the scope was DISCOVERED by this wave's scout.** *(SCOUT-REPORTED, read-only.)*

**THE TRACKER'S PRIOR BELIEF WAS THAT `#682` HAD COVERED THIS SURFACE AND SOMETHING REGRESSED. BOTH
HALVES ARE FALSE.** `#682` changed six files — the two `GradedPrintDoc` components and their tests, plus
a self-declared-dormant variant. **`chapterTestScorecardVariant` was not touched by one byte.**
⇒ **There is nothing to revert.**

- **There is NO `ChapterTestGradedPrintDoc`. The Chapter Test reuses the *Worksheet* print doc** — which
  is why `#682` improved CT's **PDF** and not its **screen.** Marked working is reachable on Chapter Test
  **only via the PDF download.**
- **An ADAPTER drops the data.** `annotatedSteps` exists and reaches `chapterTestScorecardVariant`, which
  reads it for aggregates and then **never sets `gradedAnswers`.**
- ⚠⚠ **A PURE WIRE CANNOT WORK.** The shell has **zero** `annotatedSteps` references and
  `ScorecardGradedAnswer` has **no step field** — wiring it would produce per-question cards with **no
  steps.** ⇒ **THIS IS A BUILD, NOT A WIRE**, and the fix is a real decision about size.

**THE MATRIX ROW IS WIDER THAN ANYONE HAD IT:**

| surface | verdict |
|---|---|
| **Chapter Test** | ⛔ **SPLIT PRESENT** — no step block on screen |
| **Full Mock** | ⛔ **SPLIT PRESENT, IDENTICAL** — same adapter shape |
| **Quick Practice** | ⚠ **PARTIAL** — per-question block only; steps collapsed to one line |
| Worksheet | ✅ no split |
| Check & Improve | ✅ no split |

> ⚠⚠ **THE OWNER ASKED ABOUT ONE SURFACE AND THE ANSWER IS TWO-AND-A-HALF.** ★★★ **Fixing Chapter Test
> alone would repeat the one-path-not-the-other pattern a SIXTH time, in the wave convened to end it.**
> **THE ALERT LIST IS NOT THE SET** — this row exists because the scout was asked a fifth question
> nobody had thought to ask.

⚠ **AND A SEPARATE DEFECT ON THE SAME SCREEN, which plausibly is what the owner actually saw:** the
**PRIMARY** action *"Read my graded answer sheet"* is wired to `onReadSheet: () => setScorecardOpen(false)`
— **it only closes the modal**, revealing a page body that on Chapter Test and Full Mock contains no
sheet at all. **A control that lies about what it returns**, and ⚠ **it survives any fix that only adds
the block.** `[FU-CT-READ-SHEET-ACTION-ONLY-CLOSES-MODAL]`

### CELLS NOT MOVED, AND SAID SO EXPLICITLY

**No other surface moved this wave, and no other cell is flipped.** Specifically:
- **Quick Practice, Worksheet, Check & Improve, Topic Hub, /me, the tutor, the login door, legal,
  payments** — **untouched.** Nothing in this wave read or wrote them except the scout, read-only.
- ⚠ **`[FU-SHEET-DORMANT-NO-CONSUMER]` STAYS OPEN.** `#682` is on trunk, but **being on trunk is not the
  same as being TRIGGERED** — the wiring still needs `aiClient.ts` and `DesktopCheckImprovePage.tsx`.
  **No cell may be read as live on the strength of that merge.**
- ⚠ **`WIRE-2` (`#621`) ENDED the `#578`/`#611`/`#617` dormancy. Do not restate that trio as dormant.**
  **This wave moved no dormancy in that trio.**

### ⚠ ONE MEASUREMENT DISCIPLINE THIS WAVE ADDS TO HOW THIS TRACKER SHOULD BE READ

★★★ **THE RIGHT COUNT FROM THE WRONG SET IS THE MOST DANGEROUS FORM OF A COUNT, because the number
agrees and nothing prompts a re-check.** `grep -c "fourType:"` returned the owner's expected **5** while
**missing `buildWorksheetSessionRecord` entirely** — four builders plus an interface declaration.
⇒ **When this tracker states a count of surfaces or sites, it must also state the RULER that produced
it.** ★ **A COUNT IS BOUND TO THE RULER — AND TO THE TREE — THAT PRODUCED IT.**


## 2026-08-19 — WAVE MI-INTEGRITY-5 (`#687` · `#682` · `#688` all merged). **TWO SURFACES MOVE: THE GRADER — NOW ON ALL FIVE OF ITS CONSUMING SURFACES — AND THE GRADED SHEET.** ⚠ **BOTH MOVE ON CODE EVIDENCE ONLY; THE LIVE-VERIFY IS IN PROGRESS.** The `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-19`** · **Re-derived: trunk is `caed0e1f`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now **thirteen** handoffs behind. ★ **Left as it stands, for the same reason as
the last twelve times.** Advancing a sync header over content nobody has re-reviewed **asserts that
everything below has been reconciled against the current trunk, and it has not.** The header would
then be evidence of a review that never happened. **The lag is recorded here instead**, where a reader
meets it before trusting the matrix.

### ✅ CELL 1 — the GRADER (`lazytopper/server/routes/checkSolution.cjs`)

**`#687` (`3d22ff88`) and `#688` (`caed0e1f`) are on trunk, verified by content and ancestry.**

**WHAT ACTUALLY CHANGED FOR A STUDENT:**
- **`isDeparture` now survives the structured normaliser** ⇒ rule 5, the departure cap and
  `mistakeSummary.departure` are **no longer dead** on Chapter Test, Worksheet, Full Mock, Quick
  Practice batch **and multi-question Check & Improve.**
- **The stored marking scheme no longer rules the METHOD.** The prompt previously said *"OFFICIAL CBSE
  MARKING SCHEME"* and *"grade step-by-step against these official steps"* — ⚠ **flatly contradicting
  two other clauses INSIDE THE SAME PROMPT.** ★★ **It also called our own bank's steps OFFICIAL, on a
  bank with roughly 76 misbanded and 61 garbled rows, and contradicted CBSE General Instruction 4.**
- **Presentation is now FORMAT ONLY, and the line is in the SHARED CONSTANT so both paths receive it.**
  ⚠⚠ **The pre-existing prompt lumped *"a correct reaction left UNBALANCED"* into PRESENTATION — two
  different defects, two remedies, two mark costs, under ONE label.** ★ **The mark-size check is
  decisive: CBSE typically pays 1 mark for species and 1 for balancing, so mis-bucketing
  unbalanced-as-presentation costs HALF THE QUESTION, and presentation deductions are not that size.**
  ⇒ **unbalanced-when-asked = CONCEPTUAL · wrong coefficients = CALCULATION · balanced-but-no-state-
  symbols = PRESENTATION (pinned, so it cannot drift back).**
- **A correct answer with no units is PRESENTATION** — ★ **and delivering that rule was a PATH FIX,
  not a restatement: it existed ONLY in `handleCheckSolution` and `gradeStructuredSet` NEVER HAD IT.**
- **A skipped sub-part is UNATTEMPTED: uncounted, never scored 0, never given a mistake type, never
  entering MI — but REPORTED, not omitted.** ★★ **The prompt says *"uncounted is not the same as
  unreported"* verbatim**, because two rulings on this board use opposite words for the same state and
  a lane implementing one would break the other.

⚠⚠⚠ **THE CELL MOVES FURTHER THAN IT EVER HAS, AND THIS BOARD MUST STILL SAY WHAT IS UNPROVEN:**
- **PROVEN:** the code reaches all five surfaces; the departure carry-through is asserted
  **behaviourally on both paths and compared path-to-path**; the container boot ran with a control.
- ⚠ **NOT PROVEN:** that the model **COMPLIES.** ★ **The U7 lane stated its own ceiling: *"this lane
  changes only what the model is TOLD, and no gate here can prove it COMPLIED."*** ⇒ **Most of the 19
  scenarios are PROMPT-CONTENT assertions and their own comments say so.**
- ⚠⚠ **STILL BROKEN AND NOW THE LARGEST REMAINING DEFECT:** **the subject-specific checklists — Science
  AND Maths — reach ONE PATH ONLY.** ⇒ **five surfaces still grade Science by different rules than
  Check & Improve single-question.** `[FU-SUBJECT-RULES-SINGLE-PATH-ONLY]`, lane U8.
- ⚠ **`tsc` is INAPPLICABLE to both PRs** — both tsconfigs are `include: ["src"]` and structurally
  blind to the server CommonJS routes. ★ *A green from a gate that cannot see the change is not
  evidence about the change*, and both lanes said so instead of reporting ticks.

**Scope → Settling.** ⚠ **No cell on this board may be read as "the grader is fixed" until the owner's
FIVE-SURFACE live-verify passes. It is IN PROGRESS.** The four conditions and the five surfaces are in
`CURRENT_STATE.md` §3 and `NEXT_ACTION.md` §0.

### ✅ CELL 2 — the GRADED SHEET (`src/components/worksheet/`, `checkimprove/`, `results/`)

**`#682` (`fe74a09e`) is on trunk.** **Steps 1 and 7 of SHEET-1v4:** the graded sheet now renders
honestly for **MCQ and unstepped answers** rather than showing an empty step block, and the coaching
line **names a departure instead of telling the student to "show every step".**
★★ **Step 7 fixes all three *"show every step"* sites STRUCTURALLY rather than one at a time** — the
departure branch is placed FIRST, so **no count-derived branch is reachable while a departure is
present.** ⚠ **`[FU-CI-COACHING-TWO-SHOW-EVERY-STEP-SITES]` names TWO and the verified count is THREE**
— the third says *"showing"*, which the original grep shape could not see. **The id is deliberately
not renamed; renaming orphans every reference.**
⚠⚠ **THE CELL MOVES ON TRUNK, NOT NECESSARILY ON A STUDENT'S SCREEN.** `[FU-SHEET-DORMANT-NO-CONSUMER]`
is **still open**: wiring Step 7 needs `aiClient.ts` (`+departure?: number`) and
`DesktopCheckImprovePage.tsx`, **both outside that lane's allowlist, and the lane did not build around
it.** ★ **A chunk proves it ships; only a TRIGGER proves it is live.**
⚠ **Steps 2 and 4 remain unbuilt and are ADDITIVE.** **Scope → Settling.**

### ⛔ NO OTHER CELL FLIPS — stated plainly, per `CLAUDE.md` §10

- **The stored Quick Practice scorecard did NOT move as a behaviour.** `#682` added a **comment
  only** — 21 insertions, 0 deletions, **0 non-comment added lines** — marking `gradedCount` as
  SYNTHESISED. ★ **The suite was BYTE-IDENTICAL pre/post, which was the acceptance criterion.**
  ⚠ **The defect is DORMANT, not fixed**, and the fix is U5.
- **Chapter Test and Full Mock scorecards were CHECKED and found HONEST.** `#688`'s scout confirmed
  both guard their emission with `status === "graded" && totalQuestions > 0`, and when the numbers
  *would* differ the count is **not emitted at all** and the surface says *"Graded portion shown."*
  ⇒ **`[FU-STORED-VARIANT-GRADEDCOUNT-SIBLINGS-UNCHECKED]` CLOSED. No no-fake-data violation is live
  on either surface.** ★ **A cell verified and left alone is a result; it does not earn a flip.**
- **Mistake Intelligence / the taxonomy did NOT move.** U4 was **withdrawn as specced** before any
  code was written. ⚠ **And the scout found the chain this board and its predecessors have been
  describing is wrong in one link: `MeProgressPage` reads `getMistakeLogs` DIRECTLY, not via
  `progressStore`, and there is a SECOND, undocumented taxonomy pipeline (`fourType`).** ⇒ **Do not
  redraw this row until U4a is specced.**
- **No auth, payment, routing, DPDP or content surface was touched by any lane in this wave.**

### ⚠ TWO STUDENT-VISIBLE DEFECTS THIS WAVE NAMED AND DID NOT FIX

Both are SCOUT-REPORTED, both sit on live surfaces, and **neither belongs to any dispatched lane:**
1. **`mistakeCounts` and `stepDetails` DISAGREE on one entry** — `stepDetails` filters
   `mistakeType && marksDeducted > 0` and `reconcileCounts` has no such guard ⇒ **a full-marks answer
   with a typed step can become the tutor's *"most common recent slip"*.**
2. **One calculation mistake fires `recordWrongAnswer` on the canonical topic**, routing **the whole
   chapter** into weak-areas — ⚠ **while the tutor tells the same student *"the approach was right,
   the arithmetic wasn't."*** ⇒ ★★ **A CONTRADICTION THE STUDENT CAN SEE ACROSS TWO SURFACES.**

## 2026-08-18 — WAVE MI-INTEGRITY-4 (`#684` · `#685` merged; `#682` still a draft). **ONE SURFACE MOVED: THE GRADER — AND ONLY ON ONE OF ITS FIVE CONSUMING SURFACES.** The `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-18`** · **Re-derived: trunk is `ffd352fb`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now **twelve** handoffs behind. ★ **Left as it stands, for the same reason as
the last eleven times.** Advancing a sync header over content nobody has re-reviewed **asserts that
everything below has been reconciled against the current trunk, and it has not.** The header would
then be evidence of a review that never happened. **The lag is recorded here instead**, where a reader
meets it before trusting the matrix.

### ✅ THE CELL THAT MOVES — the GRADER (`lazytopper/server/routes/checkSolution.cjs`)

**`#685` is on trunk (`ffd352fb`), verified by content and ancestry.** Two real behaviour changes:
**propagated steps no longer deduct** (award, count and deduction now share **one boundary**, reaching
all three callers through the shared function), and **the rubric is now derived and stated BEFORE the
student's work is read** at **all three prompt assemblies** — the fix for two runs on the same
2-marker producing **1/2 and 1.5/2** from **different derived value points.**

⚠⚠ **THE CELL MOVES, BUT NOT AS FAR AS IT LOOKS, AND THIS BOARD MUST SAY SO:**
- **LIVE:** the deduction change on the **single-question path** (where the owner's evidence came
  from) and on `graderEval` via the shared function; the **rubric-first change LIVE EVERYWHERE.**
- **LATENT:** the deduction change on the **worksheet path**, because `normaliseStructuredResult`
  **strips `isDeparture`.**
- ⚠ **`tsc` is INAPPLICABLE to this change** — both `tsconfig` files use `"include": ["src"]` and are
  **structurally blind to `server/**/*.cjs`.** ★ *A green from a gate that cannot see the change is
  not evidence about the change*, and the lane said so instead of reporting two ticks.

**Scope → Settling, and ENLARGED in the worst direction.** ★★★ **`isDeparture` is set only inside
`handleCheckSolution`, so rule 5, the departure cap and `mistakeSummary.departure` are ALL DEAD on
CHAPTER TEST, WORKSHEET and FULL MOCK.** ⇒ **every departure behaviour this arc built, and everything
the owner live-verified, has run on ONE SURFACE OUT OF FIVE.** **Until `DEPARTURE-DEAD` lands, no cell
on this board may be read as "the grader is fixed" — it is fixed for Check & Improve.**

### ⛔ NO OTHER CELL FLIPS — stated plainly, per CLAUDE.md §10

- **`#684` moved NO product surface.** It is `scripts/` tooling — the premise-ledger checker and its
  guard test. **It has no row on this board and should not acquire one.**
- **`#682` moved NO surface.** It is **not on trunk**, and **both symbols it adds are DORMANT with
  zero non-test consumers**, independently confirmed by a real enumeration. ★ *A chunk proves it
  ships; only a consumer proves it RUNS.* **No cell may be flipped on an unmerged draft, and none is.**
- **No other surface was touched by any lane this wave.**

### §2a — SCOPE DISCOVERED THIS WAVE

- **Grader (`checkSolution.cjs`)** — **Scope → Settling, ENLARGED.** Beyond the departure death above:
  ★★ *"both paths" is TWO HANDLERS BUT **THREE** ASSEMBLIES* — a fix aimed at the two `userPrompt`
  constants alone **would have missed the interleaved upload path.** And **no prompt stated the
  deduction rule**, so **the code would have silently corrected the model** — ★ *a prompt is a second
  implementation, and it is in scope whenever the code that reads it is.*
- **Quick Practice scorecard (`scorecardVariants.ts`, stored variant)** — **Scope → Settling.**
  `gradedCount` is **SYNTHESISED from `questionIds`, not read** — it does not exist on `SessionRecord`
  at all — so a 6-of-10 session would render *"10 of 10 questions graded"*.
  ★★★ **The honest fix is NOT REACHABLE FROM THAT FILE:** `SessionRecord` cannot represent the answer;
  the data lives only in `SessionPerQuestionPayload` behind `perQuestionRef`. **This is the wave's new
  defect class — a spec whose allowlist cannot reach the data its own ruling requires — and it is why
  the surface is Settling rather than the cell moving.**
- **Check & Improve coaching voice (`buildCiCoaching`)** — **Scope → Settling.** The *"show every
  step"* line is emitted at **THREE** sites, not the one an addendum named or the two a ruling
  corrected it to; **the third says *"showing"***, so a grep shape could not see it. ⚠ **The worst of
  the three would congratulate a student who solved a DIFFERENT QUESTION on *"Clean work."***

⚠ **THE §10 COMPANION ENTRY IN `DECISION_LOG.md` IS OWED AND IS NOT MADE HERE.** This lane's
allowlist is the six `handoff/` files named in its brief, and `DECISION_LOG.md` is not among them.
**Recorded rather than silently skipped** — *a scope discovery logged in one of its two required
places is half-logged, and the half that is missing is the one nobody notices.*

---
## 2026-08-15 — WAVE QR-UPLOAD + WAVE MI-INTEGRITY-2. **ONE SURFACE MOVED: QR ANSWER UPLOAD (`#679`, `QR-A`).**

**`2026-08-15`** · trunk `e077b3a3`.

**Exactly ONE lane moved a surface across both waves, and it is `QR-A`.** Recorded explicitly per
CLAUDE.md §10, which requires the statement in both directions:

- ✅ **QR answer upload (phone handoff path)** — **MOVED.** A student can now **crop the photo before
  it is sent**, so the grader marks the working the student meant. **Optional, skippable, defaults to
  the whole image**, and runs **BEFORE** compression. **Owner LIVE-VERIFIED on all six tests**,
  desktop and mobile, **including a session carrying state from before the change**. This surface also
  gained **its first test coverage of any kind** — the path previously had none.
  **Scope → Settling** stays as recorded: `prepareQrImage` has **one** caller and **five other entry
  points bypass it**.
- ⛔ **NO OTHER SURFACE MOVED, on either wave.** `QR-B` was never dispatched; `TAX-A` and `GRD-1v2`
  stopped at their premise phases with **zero files edited**; `TAX-B` and `SHEET-1v2` are blocked
  behind `TAX-A`. **No other cell in this tracker is flipped.**

**SCOPE DISCOVERED — belongs in `DECISION_LOG` and §2a rather than in a flipped cell:**

- **Check & Improve upload guard** — **Scope → Settling.** The shared `checkUploadFile()` covers
  **two inputs on ONE page** (`DesktopCheckImprovePage`), **not the "four inputs, both pages" the
  record claims.** ★ **The claim was TRUE when written and ROTTED**: the second page,
  `pages/app/CheckImprove.tsx`, was **DELETED** by the C&I Option-B convergence at its PR-2. **Three**
  inline re-implementations of the same guard remain (`ChapterTestUploadPanel`, `WorksheetGradePanel`,
  and the previously unrecorded `SolutionChecker`), **with three different refusal vocabularies** —
  strengthening `[FU-UPLOAD-GUARD-CONVERGE]`.
- **Mistake taxonomy (Me/Progress, all scorecards, both print docs)** — **Scope → Settling, ENLARGED.**
  The grouping is decided in **55 sites across nine groupings**, not the ~13 previously recorded and
  not the 3 the original spec named. **Every one of the nine encodes `knowledge = conceptual +
  calculation`**, so owner ruling **D1 has ZERO sites already agreeing with it** — it is a behavioural
  change across nine sites, not a relabelling.
- **Progress arc (`ProgressWindowArc.tsx`)** — **DEAD.** Zero production importers, static or lazy,
  and kept looking alive by two `vi.mock` calls in another page's tests for a module that page does not
  import. *(SCOUT-REPORTED: mount established, reachability not.)*
- **Grader (`checkSolution.cjs`)** — **Scope → Settling, unchanged in extent but re-aimed.** The
  cross-surface divergence has **no established mechanism**: three have been argued from source and
  **none checked against what the grader was actually sent.** The settling evidence — a **captured
  prompt** per document — **does not exist in the repo.**

---
## 2026-08-15 — WAVE MI-INTEGRITY (controller + 3 premise lanes). **NO SURFACE MOVES. NO CELLS FLIPPED.**

**Zero product files changed this wave**, so **no surface moved and no cell in this tracker is
flipped.** Three lanes stopped at their premise gate before any edit; the fourth was never dispatched.

**SCOPE WAS DISCOVERED, and it belongs in `DECISION_LOG` and §2a rather than in a flipped cell:**

- **Mistake taxonomy (Me/Progress, all scorecards, both print docs)** — Scope → **Settling.** The
  grouping is decided in **~13 independent sites**, not the 3 the spec named, and the surface
  `TAX-1` §5 live-verifies is **hardcoded in `ResultsScorecard.tsx`**, previously out of scope.
- **Mistake Intelligence → weak-areas routing** — **NEW surface concern**, `[FU-CALCULATION-KNOWLEDGE-BRIDGE]`,
  becoming lane `TAX-2`. *The screen is cosmetic and the bridge is behavioural* — this tracker's
  taxonomy row cannot represent it, because it is **routing, not presentation.**
- **QR answer upload** — Scope → **Settling.** `prepareQrImage` has **one** caller and **five other
  entry points bypass it**; the path carries **zero test coverage**.
- **Grader (`checkSolution.cjs`)** — Scope → **Settling.** Two grading functions, **two** scheme
  sites, and the surface→function mapping is **the reverse of what the spec recorded**: `:1208`
  serves four of five surfaces, `:792` serves one.

---
## 2026-08-13 — WAVE OPS-1 (docs-only lane `OPS-CLOSEOUT`). **NO SURFACE MOVES.**

**`2026-08-13`** · trunk `6de74d3f`.

Wave OPS-1 moved NO product surface. No cells flip. No scope was discovered on any surface.

Recorded explicitly per CLAUDE.md §10, which requires this statement when nothing moved —
a silent tracker is indistinguishable from an unchecked one.

---
## ⚠ 2026-08-11 — WAVE ME-C + WAVE CLOSEOUT (docs-only lane `HANDOFF-ME-C`). **ONE SURFACE MOVES: `/me`.** The `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-11`** · **Re-derived: trunk is `9682ba02`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now **nine** handoffs behind.

★ **Left as it stands, for the same reason as the last eight times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the
current trunk, and it has not.** The header would then be evidence of a review that never happened.
**The lag is recorded here instead**, where a reader meets it before trusting the matrix.

### ✅ THE CELL THAT MOVES — `/me` (Progress)

**Scope: Settling → SHIPPED (pending live-verify).** `#655` rebuilt `/me` on the locked v7.1
prototype and it is on trunk at `a18c6e45`.

**What a student can do on this surface now, stated as capability rather than as code:**
> **See where their marks went in a four-segment bar, see the concepts costing them most, and open
> the Topic Hub on the exact concept they came for. Both papers separately. In marks, never
> percentages.**

**Evidence the cell is moved on, not asserted:**
- **Chunk:** `assets/MeProgressPage-D36Ut9li.js`, 57,562 bytes — ★ *a test proves the code works; a
  chunk proves it ships.*
- **Differential build against trunk** for both newly-live capabilities (`?concept=` and
  `mistakeRetry`) — absent from every chunk at `eeafb99b`, present here.
- **Live browser emission:** `?concept=Tetravalency+and+catenation+of+carbon`.
- **Screenshots at 1440 / 1023 / 390 / 360**, which found **3 defects every assertion passed.**
- CI `31329859746` PASS, `Tests 1800 passed (1800)` / `Test Files 140 passed (140)`.

⚠ **The cell is NOT marked live-verified.** Static gates are necessary but not sufficient, and this
surface reads real graded data. **Owner live-verify OWED:** open `/me` as a student with graded
attempts; confirm the four-segment bar, the concept CTAs, that a CTA opens the Topic Hub **on the
named concept** rather than the chapter, **and that the DPDP controls are still last on the page with
a clickable confirm button.**

### ✅ A SECOND CELL QUALIFIES ITSELF — DPDP / account data controls

**No status change, but the reason is worth recording.** The board previously refused a DPDP row for
two reasons; one (no lane record) was discharged by `#651`. **The remaining blocker is the owner
decision `[FU-DPDP-GUARDIAN-CONSENT]`, which is UNRULED and LAUNCH-BLOCKING** — Class 10 students are
minors. **The engineering is complete** (export `#645`+`#652`, erasure `#638`, controls `#646`,
booting gateway `#644` gated by `#653`); **the surface cannot be called shipped while the legal
question is open.**

★ **And the surface survived a full-page rebuild without being touched:**
`MeProgressPage.dpdpReach.test.tsx` is **ABSENT from `#655`'s diff**, so **the compliance tests passed
UNMODIFIED against 2,311 changed lines.** They were not rewritten to fit new markup. **That is the
strongest evidence available that the surface was preserved rather than reshaped** — and it is the
second wave running in which a document handed to a lane omitted `<AccountDataControls />` entirely.

### 🛑 A SURFACE MOVED BACKWARDS, AND THE BOARD SHOULD SAY SO

**`ProgressWindowArc` is UNMOUNTED.** It rendered `%` at 8 sites and `/me` was its **only** mount;
*"marks, never percentages"* and mounting it cannot both hold. **It is now zero-mounts-with-a-live-
suite — the `MentorSolveDrawer` shape that read as LIVE across six handoff documents.**
➜ **Not a tracked student surface, so no cell exists for it — recorded here so the board does not
later "discover" it as live on the strength of its green suite.** `[FU-PROGRESSWINDOWARC-UNMOUNTED]`

**`/full-mock` lost its `/me` entry point.** The section is absent from the prototype **and both
briefs**. ⚠ **If `/full-mock`'s reachability was ever counted through `/me`, that path is gone.**
Owner confirmation owed. `[FU-ME-FULLMOCK-ENTRY-POINT]`

### ⚠ NO OTHER CELL MOVES, AND THE REASON MATTERS

`#651`, `#653`, `#654` and `#656` are **docs, CI and dependency work** — they change no student-facing
surface. `#652` **fixes a student-facing flow** (the DPDP export now completes: `10374 ms → 810 ms`
with identical 667 I/O ops and 625 records) **but its cell cannot move until a real production
download completes** on an account with uploaded photos. ★ **A merge is evidence about the
repository, not about the running system** — and this board tracks what a student can do.


---
## ⚠ 2026-08-09 — WAVE CLOSEOUT (docs-only lane `HANDOFF-CATCHUP`). **NO COMPLETION CELL MOVES**, and the `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-09`** · **Re-derived: trunk is `eeafb99b`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now eight handoffs behind.

★ **Left as it stands, for the same reason as the last seven times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the
current trunk, and it has not.** The header would then be evidence of a review that never happened.
**The lag is recorded here instead**, where a reader meets it before trusting the matrix.

### 🛑 WHY NO CELL MOVES, AND IT IS NOT THE USUAL REASON

**Last wave nothing had merged. This wave everything has** — `#644`, `#645`, `#646`, `#647`, `#648`
and `#649` are all on trunk. **The reason no cell moves is different and simpler: THIS LANE IS
DOCS-ONLY AND RAN NO LIVE VERIFICATION.**

⭐ **A cell on this board is a claim about what a student can reach.** This lane read the repository
and rescued a record; **it did not open the product.** Flipping a cell from a commit log would be
exactly the fabrication the previous two entries refused to commit — **and the fact that the code has
now merged makes that temptation stronger, not weaker.**

### NO CELL FLIPS — stated plainly, with the reason for each surface this period touched

| surface / PR | why no cell moves |
|---|---|
| **`#647` TOPICHUB-1** — `DesktopTopicHubPage.tsx`, `ConceptSpine.tsx` | **The draft objection is gone — it is on trunk now (`024db49a`).** But the reason that survives is the one that always mattered: 🛑 **it is a CONSUMER WITH NO PRODUCER.** `git grep -n 'concept=' … lib/desktop/navigation.ts` returns **ZERO**; `buildDesktopTopicHubPath`'s `DesktopRouteContext` is `{source, returnTo}` only; HPQ does not link to `/topic-hub`. ⇒ **reachable only by a hand-typed URL. MOUNT ≠ LIVE, and this board records LIVE.** ➜ the cell moves when **`ME-2`** ships the producer |
| **`#649` RETRY-1** — `services/mistakeRetry.ts` | On trunk (`6ea6e590`), and **still not a surface**. `#649`'s CI build emitted **no `mistakeRetry` chunk** — test-only on the evidence ladder. **It flips to "ships" the moment `ME-2` imports it**, and only then is there anything a student could reach |
| **`#646` SETTINGS-1** — the `/me` account-data surface | **This one really did land, and see the section below** — the blocker that stopped it getting a row last wave is **discharged**; the one that remains is an **owner decision** |
| **`#645` EXPORT-1 · `#644` TSX-1** | Server-side. **No surface of their own** — `#645` is the engine behind `#646`'s download button, `#644` is a dependency declaration. Neither is a row on this board |
| **`#635` · `#648`** | Owner/ops docs. Not product |

### ⚠ THE `Me / Progress` ROW NOW DESCRIBES A PAGE THAT HAS GAINED AN UNVERIFIED SECTION

**`#646` mounted the DPDP controls on the Me/Progress page itself** — verified by symbol and file,
not assumed:

```bash
$ git grep -n 'AccountDataControls' origin/base/approved-thru-437 -- lazytopper/src/pages/MeProgressPage.tsx
lazytopper/src/pages/MeProgressPage.tsx:41:import AccountDataControls from "../components/account/AccountDataControls";
lazytopper/src/pages/MeProgressPage.tsx:980:      <AccountDataControls />
```

⇒ **the row's `Verified ✅` was earned by arc PR-4 (`#408`) against a page that did not contain this
section.** ⛔ **The cell is NOT downgraded** — the progress surface it certifies still works, and
retro-editing a dated verification is the failure Standing Rule 3 forbids. **The gap is recorded
here instead**, which is the same handling Wave ME-A used when a `Verified` cell outlived the page it
described.

➜ **What closes it: an owner live-verify of download-my-data and delete-my-account on the deployed
`/me`** — and per the standing rule, **both surfaces, with at least one session carrying state from
before the change.** **Mobile is where most students are and it is the surface verified least**, and
`SETTINGS-1`'s own screenshots found **the BottomNav painting over the dialog, hiding the input and
BOTH buttons** at 360px. ⚠ **Shipped and unverified-live is the honest status.**

### ✅ ONE OF THE TWO REASONS THIS BOARD REFUSED A DPDP ROW IS NOW DISCHARGED

The Wave ME-B entry below declined to create a row for `#646` on **two** stated grounds. **Reason 1 is
gone:**

1. ~~*"DPDP-B stood down without handing over a close-out, so there is no lane record to populate
   Built / Redesigned / Desktop / Mobile / MI / Verified from"*~~ ⇒ **the close-out is archived in
   this PR as `handoff/WAVE_STATE_WAVE_DPDP_B_ARCHIVE.md`, byte-identical (blob
   `38b00b1f71c5b958f1a53c57b8bbb014e43a9b16`, 39,759 bytes).** `[FU-DPDP-B-NO-CLOSEOUT-HANDED-OVER]`
   is **CLOSED**. The lane record exists.
2. **STILL STANDS: this is an owner decision, and no agent has live access.** The precedent is
   `Pricing` (`#539`), which got a row **when an owner ruled on it**, not when an agent guessed one.

➜ ⭐ **OWNER DECISION STILL OWED, now the only thing in the way: does `/me`'s account-data surface get
its own row, or is it a column on `Me / Progress`?** **Re-stated rather than assumed carried** — it
was recorded once already and nothing has acted on it.

### §2a — SCOPE DISCOVERED THIS WAVE

**On `Topic Hub`: the scope grew by a dependency that lives on another surface.** `#647` shipped a
reader whose producer must be written into **`Me / Progress`** (`lib/desktop/navigation.ts`, owned by
`ME-2`). ⇒ **Topic Hub's completion is now gated on work scheduled against a different row.** That is
a cross-surface dependency this board has no column for, and it is the second time in two waves that
Topic Hub's real scope has been discovered after the fact. **Scope stays `Settling`.**
`[FU-TOPICHUB-CONCEPT-PRODUCER]`

**On `Me / Progress`: the scope grew by a legal obligation.** The row was scoped as a progress
surface. It now also carries **the product's DPDP data-download and account-deletion controls**, and
**`ME-2` rebuilds that file wholesale** — so preserving `<AccountDataControls />` is a **scope item on
this row**, not a footnote in another arc's brief. **Deleting it would be a privacy regression
shipped by a redesign.** **Scope stays `Settling`.**


## ⚠ 2026-08-09 — WAVE ME-B (`#647` · `#649`, BOTH DRAFT). **NO COMPLETION CELL MOVES THIS WAVE**, and the `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-09`** · **Re-derived: trunk is `376e30b0`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now seven handoffs behind.

★ **Left as it stands, for the same reason as the last six times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the current
trunk, and it has not.** The header would then be evidence of a review that never happened. **The lag
is recorded here instead**, where a reader meets it before trusting the matrix.

### 🛑 THE REASON NO CELL MOVES IS SIMPLER THAN USUAL: **NOTHING THIS WAVE BUILT IS ON TRUNK**

**A cell on this board is a claim about the product. Wave ME-B produced two passing lanes and
merged neither.** Verified by command rather than assumed:

```
gh pr view 647 --json state,isDraft   ->  OPEN, isDraft = true   (Quality Gate 31308051980 PASS)
gh pr view 649 --json state,isDraft   ->  OPEN, isDraft = true   (Quality Gate 31308051342 PASS)
```

⇒ **Both await the owner's `gh pr ready`, which is never an agent's step.** ⭐ **Green CI is not a
cell.** A passing gate is evidence about a branch; **this board records what a student can reach.**

### NO CELL FLIPS — stated plainly, with the reason for each surface this wave touched

| what the wave touched | why no cell moves |
|---|---|
| **`#647` TOPICHUB-1** — `DesktopTopicHubPage.tsx`, `ConceptSpine.tsx` | **TWO independent reasons, either sufficient.** (1) **It is an OPEN DRAFT — not on trunk**, so there is no product change to record. (2) **Even merged it would be a CONSUMER WITH NO PRODUCER**: nothing in the product emits `?concept=` into `/topic-hub` (`DesktopRouteContext` is `{source, returnTo}` only; **HPQ does not link to `/topic-hub` at all**), so it is reachable **only by a hand-typed URL.** **MOUNT ≠ LIVE**, and a `Topic Hub` cell asserting concept-arrival would assert a path no student can take. `[FU-TOPICHUB-CONCEPT-PRODUCER]` |
| **`#649` RETRY-1** — `services/mistakeRetry.ts` (new) | **Open draft, and pure logic with NO consumer.** ⭐ **Measured, not assumed:** CI's build ran (1124 modules, 9.69s) and emitted **no `mistakeRetry` chunk** ⇒ the code does not even ship in a bundle yet, let alone render. **A service is not a surface.** `[FU-RETRY-NO-BUILD-CHUNK-YET]` |
| **`ARRIVAL-1`** | **Zero files. There is nothing to record**, which was the correct outcome. |
| **`SCOUT-PROTO` · `SCOUT-RETRY`** | **Read-only. They wrote nothing** — by design. |

### ⛔ THE Me / Progress ROW WAS DELIBERATELY NOT TOUCHED — and this is the second wave to say so

**`[FU-ME-VERIFIED-CELL-PREDATES-631-REBUILD]` is the OWNER'S live-verify and it is explicitly not an
agent's to discharge.** The `Me / Progress` row reads `Verified ✅`, but that ✅ was earned by `#408` /
`#412` against **two pages `#631` has since deleted.** ⇒ **It is neither flipped up (nothing shipped)
nor flipped down (this docs lane has no live access, so flipping it would assert a review it did not
perform).** **The question stays open and stays the owner's.**

### ⚠ A SURFACE DID LAND THIS PERIOD — AND IT IS THE OTHER ARC'S, AND THIS BOARD HAS NO ROW FOR IT

**`#646` `SETTINGS-1` (`3d3a32a9`) merged**: a student-facing surface to **download their data and
delete their account**. That is precisely the surface the Wave DPDP-A section of this file said would
*"carry the cell flip and the live-verify"*.

⛔ **No row is created and no cell is set, for two reasons stated rather than skipped:**
1. **DPDP-B stood down without handing over a close-out** (`[FU-DPDP-B-NO-CLOSEOUT-HANDED-OVER]`), so
   there is **no lane record to populate Built / Redesigned / Desktop / Mobile / MI / Verified from.**
   **Inventing those cells would be fabricating a review.**
2. **This controller did not run that lane and has no live access.** The precedent is `Pricing`
   (`#539`), which got a row **when an owner ruled on it**, not when an agent guessed one.
➜ ⭐ **OWNER DECISION OWED: does `/me`'s account-data surface get its own row, or is it a column on
`Me / Progress`?** Recorded here so it is not lost between two arcs.

### §2a — SCOPE DISCOVERED THIS WAVE

**Scope WAS discovered, and it is logged in §2a below and in `DECISION_LOG.md`.** `Topic Hub`'s
`Scope` cell already reads **Settling**, so there is no cell to change — the discovery is the
**producer half**, which moved into `ME-2`'s allowlist rather than onto this matrix.

---

## ⚠ 2026-08-09 — WAVE DPDP-A (#640 · #639 · #638). **NO COMPLETION CELL MOVES THIS WAVE.** The `Trunk at last sync` header is STILL STALE and STILL deliberately not updated.

**`2026-08-09`** · **Re-derived: trunk is `6f7da56e`.** The header at the top of this file still reads
`203fb370` (Wave 5C) — now several handoffs behind.

★ **Left as it stands, for the same reason as the last five times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the
current trunk, and it has not.** The header would then be evidence of a review that never happened.
**The lag is recorded here instead**, where a reader meets it before trusting the matrix.

### NO CELL FLIPS — stated plainly, with the reason for each surface this wave touched

**DPDP-A was SERVER AND PRIVACY work. Not one of its three lanes changed a student-visible surface**,
so there is nothing for the Built / Redesigned / Desktop / Mobile / MI / Verified columns to record:

| what the wave touched | why no cell moves |
|---|---|
| **`#638` ERASE-1** — `lazytopper/server/routes/accountErasure.cjs`, `services/accountErasure.cjs` | 🛑🛑 **No student-facing surface exists**, and the code **is not running in production** — the `#638` deploy crashed on boot and Railway rolled it back. **`SETTINGS-1` (wave DPDP-B) is the surface**, and it carries the cell flip and the live-verify. **Recording anything here would assert a capability a student cannot reach.** |
| **`#639` USERS-1** — `learnerAccountService.ts`, `AuthContext.tsx`, `studentDataMap.ts` | Removes a **dead write** on the login path. Nothing a student can see changed — that is precisely the finding: the write was **never issued at all**. ✅ Deployed, but invisible by construction. |
| **`#640` CLEARTEXT-1** — five new `*.uidOnly.test.ts` | **Test-only, zero production-code change**, all five `.ts` byte-identical to trunk by `git hash-object`. **A guard is not a surface.** |

### ⚠ NO SCOPE WAS DISCOVERED ON ANY TRACKED SURFACE — so nothing is set to Settling

Per `CLAUDE.md` §10 the alternative had to be considered explicitly rather than skipped. **This wave
discovered scope, but not on a surface this file tracks:** the `tsx` deploy blocker, the Dependabot /
`catalog:` root cause, and the DPDP legal question are **infrastructure and legal**, not product
surfaces. **They are recorded in `DECISION_LOG.md` and `OPEN_QUESTIONS_AND_FOLLOWUPS.md`, not here**,
and §2a is deliberately untouched.

### 🛑🛑 THE ONE THING A READER OF THIS BOARD MUST NOT CONCLUDE

**Do not read "the erasure shipped" off any row of this matrix.** On trunk it is **merged**; in
production it is **not running**; to a student it is **unreachable**. ⇒ **Three separate states, and
only the first is true today.** The surface that would move a cell is **`SETTINGS-1`**, and it is
blocked behind `[FU-ERASE-1-GATEWAY-TSX-UNDECLARED]`.

---
## ⚠ 2026-08-09 — WAVE ME-A (#634 · #641 · #637 · #636, + #629/#630/#632/#631/#633). **NO COMPLETION CELL MOVES THIS WAVE**, and this file's `Trunk at last sync` line is STILL STALE and STILL deliberately not updated.

**`2026-08-08T23:31:55Z UTC / 2026-08-09 05:01 IST`** · **Re-derived: trunk is `e8f89863`.** The
header at the top of this file still reads `203fb370` (Wave 5C) — now several handoffs behind.

★ **Left as it stands, for the same reason as the last four times.** Advancing a sync header over
content nobody has re-reviewed **asserts that everything below has been reconciled against the
current trunk, and it has not.** The header would then be evidence of a review that never happened.
**The lag is recorded here instead**, where a reader meets it before trusting the matrix.

### NO CELL FLIPS — stated plainly, with the reason for each surface this wave touched

**ME-A was ENGINE WORK. Three of its four lanes changed no student-visible surface at all**, so
there is nothing for the Built / Redesigned / Desktop / Mobile / MI / Verified columns to record:

| what the wave touched | why no cell moves |
|---|---|
| **`#634` MARKS-1** — `progressStore.ts` | ⚠ **Merged with NO CONSUMER.** Nothing a student can see changed. **ME-2 is the first consumer** and carries the live-verify debt. |
| **`#641` OPS-LIFT-1** — an ops guard + a contract test | **A gate change. It touches no surface at all.** |
| **`#637` MI-CONCEPT-1** — the mistake log | **Adds two fields to a persisted record.** The MI cells already read ✅/🟡 where relevant; **nothing a student sees changed yet** — attribution becomes visible only when ME-2 renders it. **Owner live-verified the WRITE, not a rendered surface.** |
| **`#636` TRENDS-MARKS-1** — `prediction/**` | ⚠ **`expectedMarks` is DORMANT — tree-shaken out of every `assets/*.js`.** **HPQ's live ranking is UNCHANGED and pinned by a test proven able to fail** — which is precisely a statement that **Exam Trends and HPQ/Predicted did NOT move.** |

### ⚠ ONE SURFACE **DID** MOVE — and its `Verified` cell now describes a page that no longer exists

**`#631` ME-PROGRESS (`6c94d8f0`) rebuilt `/me`.** It converged onto a single responsive
`MeProgressPage.tsx`, **DELETED both device twins** (`pages/desktop/DesktopMePage.tsx`,
`pages/mobile/MobileMePage.tsx`), and **stopped the page reading device-local data** — verified on
trunk as **6 `getWindowedProgress`, 0 `loadInsights`**. ⭐ **Before it, a student who practised on a
phone and opened `/me` on a laptop saw a different, emptier page. That was a live defect and it is
fixed.**

**The Me / Progress row already reads ✅ across Built / Redesigned / Desktop / Mobile / MI /
Verified, so there is no cell to flip UP.** ⚠ **But the `Verified ✅` was earned by `#408` / `#412`,
"owner LIVE-VERIFIED on the stable link" — against the two pages `#631` has since deleted.**

➜ ⛔ **NO CELL WAS FLIPPED DOWN EITHER.** Flipping a `Verified` cell is a claim about the running
product, and **this docs lane has no live access — it would be asserting a review it did not
perform**, which is the same error the stale sync header above is deliberately avoiding.
➜ ⭐ **OWNER DECISION OWED: does `/me` need a fresh live-verify against `MeProgressPage.tsx`?**
Logged as **`[FU-ME-VERIFIED-CELL-PREDATES-631-REBUILD]`** in `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.
⚠ **It compounds with `[FU-ME-MOBILESELFCHROME-NESTING]` on the same page** — `#631` nests
`<MobileSelfChrome>` INSIDE `<RequireAuth>` while eight other usages wrap the gate, and carries a
comment the nesting contradicts. **Both are folded into ME-2 (Wave ME-C).**

### §2a — SCOPE DISCOVERED THIS WAVE

**NO surface's Scope changes.** Nothing this wave discovered widened a surface's definition; the four
disproved spec premises were about **mechanism** (where `subtopic` lives, which ids resolve, what
already exists, and that canonicalising and pinning HPQ are mutually exclusive), **not about what a
surface must contain.** Recorded here explicitly so a later reader does not have to infer the
absence — **the four premises are logged in `DECISION_LOG.md` and `CURRENT_STATE.md`, not as scope
discoveries.**

⚠ **One CONTENT limit was quantified this wave and it WILL constrain ME-2's surface**, though it is
not a scope change to any row here: **9.05% of the bank (773 of 8,543 questions) can never yield a
concept** — 13 chapterwise Science files carry one echo subtopic on every row, plus `"General"` ×224
across 25 topicKeys. ➜ **ME-2's "By concept" slicer must degrade to an honest empty state for those
chapters and must NOT fall back to topic level.**
➜ `[FU-BANK-13-SCIENCE-CHAPTERS-NO-SUBTOPICS]`.

---


## ⚠ 2026-08-07 — WAVE 5F (#619 · #620 · #625 · #621 · #626 · #627). THIS FILE'S `Trunk at last sync` LINE IS STILL STALE, AND IS STILL DELIBERATELY NOT UPDATED.

**Re-derived: trunk is `fbfb57fa`. The header at the top of this file still reads `203fb370`
(Wave 5C) — now several handoffs behind.**

★ **Left as it stands, for the same reason as the last three times.** Advancing a sync header over
content nobody has re-reviewed asserts that everything below has been reconciled against the current
trunk, and it has not. The header would then be evidence of a review that never happened. **The lag
is recorded here instead**, where a reader meets it before trusting the matrix. Reconciling this file
is a job of its own; it is not a line-item in a docs PR.

### ★★ THIS IS THE FIRST WAVE IN THIS RUN THAT MOVES A COMPLETION CELL — and it is Quick Practice

**QUICK PRACTICE MOVED, AND IT MOVED IN BOTH DIRECTIONS BEFORE SETTLING.** Stated explicitly per
§10 — **silence is not an answer.**

- **Quick Practice — `Built` / `Verified`: ✅ MOVES TO VERIFIED.** The surface was **exam-shaped but
  functionally dormant** at the start of this wave: `#578` (per-question image support), `#611`
  (`gradeQuickPracticeBatch`) and `#617` (the graded answer sheet) were all **merged with zero
  callers**. `#621` supplied the caller — **one batched grading call at Finish**, `textAnswer` sent,
  `uploads` filtered so a typed-only answer cannot shift a later photo, and the exported
  `MAX_BATCH_UPLOADS` read client-side so a 13-photo session **warns instead of taking a bare 400**.
  `#626` and `#627` then made the SERVER actually grade what the client sends.
  ★★ **VERIFIED means live-verified, and here that is load-bearing:** `#621` shipped with a **full
  zero-skip CI receipt and typed grading still returned a 400 on every attempt.** The cell moves to
  Verified on the **owner's three-check live-verify including the control** — typed wrong -> 0 with a
  reason, typed correct -> marks awarded, blurry photo -> `couldNotRead` still fires — **not on the
  merge.**
  ⚠ **Honest limits on what shipped, recorded as limits and not as regressions:**
  the graded sheet is **NOT a route** — not linkable, not bookmarkable, not reachable from history,
  and QP sessions therefore **do not appear in `SurfaceHistory`** alongside Chapter Test and Full Mock
  (`[FU-QP-GRADED-SHEET-NOT-A-ROUTE]`, **deferred not resolved**, `[FU-QP-HISTORY-RAIL]` now cheap);
  the sheet names where marks were lost in **two lines** rather than **step by step**
  (`[FU-QP-GRADED-SHEET-NO-STEPWISE-MARKING]`); **a failed batch writes no session record**
  (`[FU-QP-BATCH-FAILURE-NO-RECORD]`); and ⚠ **a declared GATE-3 regression** — in collect mode the
  locked "Check my answer" CTA is **not rendered**, so the paywall boundary on this surface **is the
  402 at Finish** (`[FU-QP-GATE3-COLLECT-MODE-PREMIUM-PREVIEW]`).
  🛑 **AND ONE THAT IS NOT A LIMIT BUT A BLOCKER:** a normal phone photo **exceeds the upload limit**
  on the **free-tier** path (`[FU-UPLOAD-LIMIT-BLOCKS-PHONE-PHOTOS]`). **The surface's primary input
  method does not work from a phone.** It is recorded here so nobody reads "Verified" as "ready for
  the ~50-student QA pass".

- **Check & Improve — no cell moves, and one fact must be recorded against it.** ★ **The prompt-fence
  injection surface is LIVE ON THIS SURFACE TODAY**, and has been since `57224f49` —
  `SolutionChecker.tsx` and `DesktopCheckImprovePage.tsx` send student free text through the identical
  fence. **Wave 5F EXTENDED that surface to the batch path; it did not create it.** Forgeable **yes**;
  the damage is **self-inflicted grade inflation and a polluted OWN MI** (the privilege boundary
  holds). **Carried UNRULED into Wave 5G as its own lane, covering all three call sites.**

- **Grading / AI back end — no cell moves; tooling and infrastructure, not a student surface.**
  `#619` gated unattended question generation (**proven in production**, and it found
  `[FU-WARMGATE-DRIZZLE-SCHEMA-DRIFT]` — 🛑 **no `drizzle-kit push`**); `#620` made AI spend
  attributable by workload from the next spike onward.

- **Admin — ⚠ NOT ESTABLISHED, and recorded here rather than assumed.** The two `/admin/diagram-*`
  pages are reported as the only `/admin/*` routes **not** wrapped in `<RequireAuth>`, posting free
  text to `/api/generate-diagram`. **Whether they are blocked server-side is unknown.** No cell moves
  on an unverified claim — **the finding comes first.**

- **MI cell unmoved on every row.** Nothing this wave changed what MI is or says. ⚠ An injection can
  pollute a student's **OWN** MI, which is a property of the fence item above, not a change to MI.

### §2a — SCOPE DISCOVERED THIS WAVE

★★ **SCOPE WAS DISCOVERED, and it belongs to Quick Practice.** The definition-of-done for this
surface grew by **two necessary pieces nobody had named** before the owner ran it:

1. **The server had to ADMIT and then CORRECTLY PROMPT a typed-only batch.** The wave was planned as
   one client lane; it took **three further PRs** (`#625`, `#626`, `#627`) because
   **a field reaching the emitter is not the request reaching the emitter**, and **admitting the
   request is not the same as building a coherent prompt for it.**
2. **The upload path has to accept a phone photo.** `[FU-UPLOAD-LIMIT-BLOCKS-PHONE-PHOTOS]` is not a
   polish item — **it is the surface's primary input method**, and it is pre-launch blocking.

⇒ **Quick Practice's Scope cell is set to `Settling`.** It is not `Locked`: two necessary pieces for
its own definition-of-done were discovered inside a single wave, and one of them is still open.
Logged in `DECISION_LOG.md` for the same date.

**No other surface's Scope cell changes.** Check & Improve is already `Settling`; the fence item is a
**pre-existing** property of that surface, not scope this wave discovered on it.

---

## ⚠ 2026-08-06 — #623 `NAME-2`. THIS FILE'S `Trunk at last sync` LINE IS STILL STALE, AND IS STILL DELIBERATELY NOT UPDATED.

**Re-derived: trunk is `2ca9a3d0`. The header at the top of this file still reads `203fb370`
(Wave 5C) — now several handoffs behind.**

★ **Left as it stands, for the same reason as last time.** Advancing a sync header over content
nobody has re-reviewed asserts that everything below has been reconciled against the current trunk,
and it has not. The header would then be evidence of a review that never happened. **The lag is
recorded here instead**, where a reader meets it before trusting the matrix. Reconciling this file is
a job of its own; it is not a line-item in a docs PR.

**#623: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per
§10 — **silence is not an answer.** The lane moved one surface that is already ✅ Built / Verified, so
no cell moves. What changed, recorded for shape rather than state:

- **Login / Auth (`#623`)** — **the phone step now captures a name.** The same self-declared
  segmented control the email step got at `#616`, reusing `.lt-login-seg` rather than a second rule
  set (`role="group"`, "I'm new here" pre-selected, `data-testid="lt-phone-mode"`), a required
  `Your name` field on the create branch only, and per-branch copy replacing the retired *"phone
  works the same either way"* line — which stopped being true the moment the step began asking.
  **Owner LIVE-VERIFIED on a real handset**, including a **second sign-in on the same number** proving
  the no-overwrite guard fires against a live Firebase record.
  ★ **The surface's nameless-account defect is now closed on ALL THREE methods** — Google supplies a
  name, `#616` closed email, `#623` closes phone. **`[FU-AUTH-PHONE-DISPLAYNAME-NEVER-SET]` is
  CLOSED for new accounts.**
  ⚠ **The surface is STILL not complete, and the remaining gaps are unchanged by this lane:**
  **nothing backfills accounts already created without a name** (`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]`
  — ★ a sequencing constraint on the ~50-student QA pass), and **a phone-first student still cannot
  add an email**, so one who later signs in with Google gets a second account
  (`[FU-AUTH-EMAIL-LINK-DIRECTION]`, `AUTH-1`'s, runs alone, **split accounts unrecoverable by
  design**). Recorded as honest limits on what shipped, not as regressions.

**No Scope cell changes:** Login is `Locked`, and `#623` added **no new necessary piece for its own
definition-of-done** — it delivered a piece already named and queued as `NAME-2` in the previous
handoff. **No scope was discovered by this lane.**

---

## ⚠ 2026-08-06 — #615-#616. THIS FILE'S `Trunk at last sync` LINE IS STALE, AND IS DELIBERATELY NOT UPDATED.

**Re-derived: trunk is `1b477e5f`. The header above still reads `203fb370` (Wave 5C).**

★ **It is left as it stands on purpose.** Advancing a sync header over content nobody has
re-reviewed would assert that everything below has been reconciled against the current trunk, and it
has not — the header would then be evidence of a review that never happened. **The lag is recorded
here instead**, where a reader meets it before trusting the matrix. Reconciling this file is a job of
its own; it is not a line-item in a docs PR.

**#615-#616: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly
per §10 — silence is not an answer. **Both lanes moved surfaces that are already ✅ Built / Verified,
so no cell moves.** What changed, recorded for shape rather than state:

- **Login / Auth (`#616`)** — the door now runs on a **self-declared branch**: a segmented control on
  the email step (`role="group"`, "I'm new here" pre-selected), so the page never has to infer who is
  new and each branch makes **one** call reporting on the **first** submit. The **offer block merged
  and moved into the brand column** (with a price-free compact mirror below 1024px), and **legal sits
  in the auth column at every width** — a desktop brand-column mount was tried and **reversed on
  live-verify because it fell below the fold**. Forgot-password is confined to the returning branch.
  **Owner LIVE-VERIFIED on production, desktop and mobile.**
  ⚠ **The surface is NOT complete for phone:** `§9` was not started, so **phone-first students still
  land nameless** (`[FU-AUTH-PHONE-DISPLAYNAME-NEVER-SET]`), and **nothing backfills accounts already
  created without a name** (`[FU-AUTH-DISPLAYNAME-NO-BACKFILL]`). Recorded as honest limits on what
  shipped, not as regressions.

- **SEO / crawler surface (`#615`)** — **the sitemap now lists exactly three URLs**: `/app/`,
  `/app/exam-trends`, `/app/pricing`. The four-URL version advertised `/topic-hub`,
  `/highly-probable/10/Maths` and `/practice/10/Maths`, all auth- or premium-gated and **all 404 at
  the root**. Canonical moved to `https://www.lazytopper.com/app/`, **the only URL that resolves** —
  measured `308 → 307 → 200`. ⚠ **The domain still has no homepage of its own**
  (`[FU-SEO-ROOT-IS-A-REDIRECT]`); that is a shape decision this lane did not make.

---

**#579–#582: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10 — silence is not an answer, and this is a verified statement rather than an omission. **Surfaces this wave MOVED, none of them in build state:** **Login / Auth** was rebuilt into **one door with a blocking email verification** (#582) — a behaviour and flow change on a surface already ✅ Built/Redesigned/Desktop/Mobile/Verified, so **no cell moves**; **owner LIVE-VERIFIED end to end** (Google and phone show no gate; a fresh email gets the gate, the mail and entry; a wrong password shows the right copy and creates **no second account**). ⚠ Two pre-existing contrast defects on this surface were **found by screenshot and fixed in the same PR** — they were invisible to every assertion in the repo, which is a fact about the surface's coverage, not about its build state. ⚠ **The verification gate is PAGE-SCOPED, not app-wide** — a restored session bypasses it (`[FU-AUTH-VERIFY-NOT-APP-WIDE]`), and `/login` can still create nameless accounts (`[FU-AUTH-NAME-PROMPT]`); **both are recorded as honest limits on what shipped, not as regressions.** **Check & Improve** (#580) now shows a **proper gate rather than an error** for a student without entitlement — a defect repair inside a shipped surface, **owner-confirmed on production**; Practice, Exam Trends, the bank and Progress were verified **untouched**, and "Show steps" is still free. **Pricing / the paywall** — ⚠⚠ **this is where scope was DISCOVERED, and it is launch-blocking**: the "Choose a Plan" modal sells **Smart Study Planner, Daily Focus Mix, Full Analytics Dashboard** and Chapter Hub, and **three of those are RETIRED SURFACES** ⇒ **the paywall is selling four things the product no longer ships, to a student being asked ₹599.** It also offers **only "Choose Plan" and no "Keep using Basic"**, and renders correct copy in an **error-red box** — *a locked feature is not a mistake the student made.* **Ops gates, supply chain and CI wiring** (#579, #581, GATE-1b) — **tooling and infrastructure, not a student surface.** **MI cell unmoved on every row** — nothing this wave changed what MI is or says, and ⚠ **the pre-existing `CLAUDE.md` §5 conflict remains open and is NOT introduced by this wave.** **No Scope cell changes:** every surface the discovered scope touches (**Pricing**, **Check & Improve**, **Login**) is either **already `Settling`** or, in Login's case, `Locked` with **no new necessary piece for its own definition-of-done** — the paywall copy belongs to **Pricing**, which is already `Settling`. See §2a.


**#566–#575: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10 — silence is not an answer, and this is a verified statement rather than an omission. **Surfaces this wave MOVED, none of them in build state:** **Auth / Login** gained the founding-offer strip plus an after-trial line (#566), rendered on desktop **and** mirrored on mobile from one shared constant — *behaviour on a surface already ✅ Built/Verified*, so no cell moves; **owner LIVE-VERIFIED at desktop and phone.** ⚠ `/app/sign-up` renders a **different component** (`SignUpPage`), so the strip is **absent there until the AUTH-3 one-door lane lands** — expected, and recorded here so nobody reads it as a regression. **Home — Desktop and Mobile** gained a zero-attempt `FirstSession` start card (#569, **owner LIVE-VERIFIED**: fresh account → card appeared → graded one answer → card vanished), then #573 **merged it into one slot with the MI card**, deleted a redundant mobile "Signed in" pill and removed a search placeholder reading *"Search topics, chapters, questions…"* that **could return none of those three**. ★ **The card count is pinned at exactly one by four tests and its POSITION by two more**, so *"replaced the empty state"* is proven rather than *"one card exists."* All of this is behaviour on surfaces already ✅ Built/Redesigned/Verified. **Mobile account menu** (#575) — a hook-order fix; **student-visible only in that `/app/browse` stops crashing for returning students**, which is a defect repair inside a shipped surface. **Premium / trial gating** (#574) — a returning-to-correct fix: **the 7-day trial now actually activates**, which is the behaviour the surface always claimed. **Infrastructure and security, not a student surface**, and invisible to a student for whom it already worked. **MI cell unmoved on every row** — #573 changed **where** the MI card is mounted (into the shared `FirstSession` slot via a `fallback` prop, **zero new state**) and **not what MI is or says**; the doctrine that **MI is navy-sidebar chrome only** is untouched, and ⚠ **the pre-existing conflict remains open and is NOT introduced by this wave: `CLAUDE.md` §5 says MI is sidebar chrome ONLY, while trunk renders an MI card in BOTH Home page bodies.** Reported, not resolved — **owner's call.** **Scope WAS discovered** — the retention answer (`[FU-RETENTION-ALREADY-MINIMAL]`, and the **PDF-at-grading-time** gap that runs the other way), the DPDP deletion/export question, and the BATCH-1 blast-radius correction (**four live surfaces on the batch path, including C&I — not three on a path being left alone**). **No Scope cell changes:** every surface that scope touches (**Check & Improve**, **Home**, **Pricing**) is **already `Settling`**, and the remainder (ops-gate wiring, git/branch protection, cost modelling, legal) is **tooling, infrastructure and commercial mechanism — not a student surface's definition-of-done.**

**#557–#563: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10 — silence is not an answer. **Surfaces this wave MOVED, none of them in build state:** **Home — Desktop (`pages/desktop/DesktopHome.tsx`) and Mobile (`pages/app/MobileHome.tsx`)** now render `<LinkPhoneNudge />` (#557), and a per-browser returning-visit counter exists for the first time; EV-1's screenshots at 390/768/1024/1440 show **no layout defect and no residual gap when dismissed**, and ★ `spaced` is a **prop, not a wrapper div**, because an always-rendered wrapper would push every student's layout down even when the nudge renders null. This is *behaviour on a surface already ✅ Built/Redesigned/Verified*, so no cell moves. **Auth — sign-in method linking** gained a component and 14 tests; the modal's lifetime is deliberately **not** tied to the nudge's visibility, or a successful link would unmount the confirmation mid-success. **Check & Improve — grading server:** the protection **changed form** (#558: blanket ban → 32 targeted tests + asserted replacements in both gates; convergence 97→100/100, overlay 34→36/36) and the model's output is now **schema-constrained** (#559). The student-visible surface is unchanged; the grader file itself was byte-identical to trunk at #558. **Premium / trial gating** is now enforced by Firestore rules rather than by client trust (#561, #563) — **infrastructure and security, not a student surface**, and deliberately invisible to a legitimate student: a real 7-day trial behaves exactly as before, which is what the fresh-student live-verify confirmed. **Login** — #562 corrected two stale reCAPTCHA comments; **comments only, zero behaviour**. **The retired `pages/Home.tsx` was deleted** (#562) — an unrouted file that was never a matrix surface; the live Home surfaces are `DesktopHome`/`MobileHome` and are untouched by that deletion. **MI cell unmoved on every row** — nothing in the wave touched Mistake Intelligence, and #559's nullable-`mistakeType` decision exists precisely to keep MI from being fed invented values. **Scope WAS discovered** — five items, logged in `DECISION_LOG.md` and in §2a below. **No Scope cell changes, and that is a verified statement rather than an omission:** every surface the discovered scope touches (**Check & Improve**, **Home**, **Pricing**) is **already `Settling`**, and the remaining discoveries (ops-gate wiring, the deploy layer) are **tooling and infrastructure, not a student surface's definition-of-done**.

**#546–#552: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10. The wave was edge hardening, gate repair, instrumentation read-out, pricing copy, and two auth-surface reachability fixes — not surface build state. Surface-by-surface: **api-server edge** — #546 is infrastructure, not a student surface. **CI gates** — #547 repaired a guard; no student-visible behaviour. **Admin/ops** — #549 added an owner-only endpoint deliberately absent from the browser CORS preflight list; not a student surface. **Pricing page** — #548 changed published figures and one FAQ sentence; the surface was already Built/Verified and does not move. **Auth / Sign-up** — #550 adds a required name field and #551 makes an already-live phone path reachable; both are *behaviour* on a surface already Built, so no completion cell moves, but they are the wave's only student-visible changes and are recorded here for discoverability. **Rate limiting** — #552 corrects caller identity; invisible until a student hits a cap, at which point it is the difference between 3/day and their real allowance. **MI cell unmoved on every row** — nothing in the wave touched Mistake Intelligence. **Scope discovered** (`[FU-PRICING-FOUNDING-COHORT]` — a published promise the product cannot enforce; nothing counts subscribers or closes the offer at 200) is logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` + `NEXT_ACTION.md`; it does not move a Scope cell, because it concerns a commercial mechanism rather than a student surface's definition-of-done.

Previous sync: `1013daa7` (**#538–#540 - LANE H**: #538 forgot-password recovery, **enumeration-safe by ALLOWLIST** — `RESET_SURFACEABLE_ERRORS` admits only request-shaped failures so every other code, *including ones Firebase has not shipped yet*, falls through to one neutral notice; it fails SAFE where a denylist would not, and it is now the repo's reference implementation. **Owner LIVE-VERIFIED end to end.** #539 published ₹599/month + ₹4,999/board year from a single `src/config/pricing.ts` — the real finding was that the price lived in **five places across four files, two of them live and route-mounted** (`PracticeLimitGate:90`, `MockViewGate:189`), so a student would have seen ₹599 on `/pricing` and ₹149 at the moment of upgrade intent; the no-literal guard checks **two shapes**, because the most dangerous instance (`price: "149"` in JSON-LD) carries no rupee sign at all. #540 instrumented Gemini token/thinking usage **per handler function, not per source file** — `checkSolution.cjs` holds three endpoints across two billing classes, so a file-level map would have corrupted the very cost numbers the lane exists to produce. **★ The efficiency tier is gated behind `[FU-TELEMETRY-NO-READ-PATH]`** — #540 measures but nothing reads it. See `handoff/LazyTopper_Cost_Pricing_Analysis_v1_1.md`, committed with this update.) Previous sync: `7185c5f` (**#531–#535 - LAUNCH-BLOCKER WAVE + DEAD-PAGE SWEEP**: #531 `/sign-up` post-auth redirect guarded (`isSafeInternalPath`, defence-in-depth not a live exploit); #532 legal reachable (Lane C); #533 `Welcome.tsx:1867` "Last 5 years pattern" → "Board paper pattern" (text-only; the caption labels a *decorative* 5-row grid, so the number was dropped rather than raised to ten); #534 12 unrouted page files deleted (Lane E; 8 `scripts/ops/**` content-fixture pages spared); #535 both trial auto-activate write sites removed (`useSubscription.ts` + the unconditional `AuthContext.tsx:233`) and the real trial CTA wired into `RequirePremium` — owner LIVE-VERIFIED on production. **★★ The wave surfaced a cost-exposure tier that now outranks the empty code-side launch-blocker tier** — `/check-improve` and worksheets are ungated/unmetered, no server entitlement, no rate limit; see `OPEN_QUESTIONS_AND_FOLLOWUPS.md`.) Previous sync: `7998ee4a` (**#528 - PR-B2: THE RAIL TUTOR ENTRY + THE HEADER STACKING FIX**: a **Tutor entry at rank 2** of the `DesktopShell` rail that **opens the shared `TutorPickerModal` and does not navigate** - a discriminated-union `NavItem` narrowed by `"action" in n`, so the five existing entries stay byte-unchanged and no placeholder `to` ships an anchor into a dead route; plus `position: relative; zIndex: 35` on the header, resolving **`[FU-HUB-DROPDOWN-ZINDEX]`**. 2 files, +428/-24. Owner byte-reviewed and **LIVE-VERIFIED**. **This completes the original Home spec end-to-end** - PR-B was its last unbuilt half. ★★ The ceiling was **50, not 9998**: `.command-palette-backdrop` (`styles.css:6494`), a sibling of the shell opened by the header's OWN search box - and the FU's recorded `zIndex: 55` was **above** it, both of its bounds having rotted (TrendsPage retired, the two drawers deleted in #516). ★★ Mobile and desktop needed **different SHAPES of fix**: mobile's invariant is "no trap ancestor", desktop's is "the trap must outrank page content", because the header's blur is intended design. ★★ The picker mounts at the **shell root** - inside the header its z-index 60 would have been trapped under the new 35, fixing the bug while shipping a fresh instance of it.) Previous sync: `2865432` (**#520 + #522 - THE HOME REDESIGN ARC**: the duplicated Worksheets hero retired (it and Practice carried the identical destination string), the tutor surfaced via a SHARED firebase-free `TutorPickerModal`, MI rebuilt, the mobile carousel, and the §3 login/return contract with the chapter surviving the round-trip [#520, 5 files +1563/-1059]; then the signed-out SAMPLE MI panel RESTORED to that conversion surface, the practice-hub "side and edge" card colour treatment - which fixed a spine that had NEVER rendered - and `MobileAccountMenu` extracted so mobile Home can carry the account avatar without adopting MobileShell [#522, 5 files +877/-258]. Owner byte-reviewed both, LIVE-VERIFIED #522. **PR-B (the DesktopShell rail Tutor entry) is the remaining piece and is now UNBLOCKED.**) Previous sync: `ee5cd640` (**#521 - EXAM TRENDS DESIGN UPLIFT**: presentation-only restyle of `ExamTrendsRanked.tsx`, 2 files +1150/-574; one copy change `Open`->`Learn`; owner-signed tier data proven byte-frozen twice over and re-verified independently by the owner. **#519, #520 (PR-A Home) and #522 (PR-A2 Home fixes) are NOT reflected here - the Home lane's combined handoff covers #520 + #522.**) Previous sync: `a86feda` (**#516 - THE TUTOR RETIREMENT IS COMPLETE**: PR-2 of 2 deleted the dead old-tutor cluster, the unreachable `MentorSolveDrawer`, the `/api/mentor` endpoint and the persona/test-bot cluster - **62 files, +34/-15,239**, the largest deletion this repo has taken. Owner byte-reviewed the full deletion set and merged. **NO completion cell moves and NO surface changes for a student** - dead-code removal beneath surfaces that already stopped using it at #512. **`[FU-TUTOR-LEGACY-RETIRE]` CLOSED end-to-end.** ★★ **A FALSE CLAIM IN THIS FILE IS CORRECTED**: the post-#512 sync recorded `/api/mentor` + `MentorSolveDrawer` as **"LIVE in PracticePage" and must-keep**. Both were **dead** - the drawer was MOUNTED but unreachable (trigger prop threaded three levels down into an unused `_onOpenMentorBoard` binding; its `?journeyMentor=` auto-open had no producer), and the endpoint had no product caller once the old tutor died. **Mount is not liveness.** `types/mentor.ts` DOES survive, but for a different reason than recorded - a shared TYPE module feeding `src/ai/aiClient.ts` (33 importers) and the live grading stack. **`topicHubMastery` UNTOUCHED** (owner still holding; that lane is now unblocked). `App.tsx` byte-frozen. Scope discovered ⇒ §2a; no Scope cell moves. Previous sync: `a40fa75` (**#515 - WAVE-3: TESTS ARE TYPECHECKED · 26 GARBLED BANK ROWS RECOVERED FROM SOURCE · "REFRESH SET" ACTUALLY REFRESHES**: one PR, three file-disjoint subagent lanes, three independently revertable commit-sections; 17 files, zero forbidden; owner byte-reviewed the pushed diff against CBSE maths + the source citations and merged; CI `quality-gate` PASS + `lane-overlap` PASS.

**#531–#535: NO CORE-MATRIX COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10. The wave was hardening / text / deletion / gate-chrome, not surface build state. Surface-by-surface: **Auth / Sign-up** — #531 hardened the post-auth redirect (behaviour, not a completion cell). **Legal** — #532 made policies reachable (reachability, not a matrix surface). **Welcome (Exam Trends preview caption)** — #533 changed one caption string; the surface was already Built/Verified and does not move. **Dead pages** — #534 deleted 12 unrouted files that were never in the matrix (no student surface). **Premium gate / `RequirePremium`** — #535 added the trial CTA: this is the only *new rendered behaviour* on a chrome surface (the paywall), but it is a gate, not a core student surface, so no matrix row moves; recorded here so the CTA is discoverable. **MI cell unmoved on every row** — nothing in the wave touched Mistake Intelligence. **Scope discovered (cost-exposure tier) is logged in `OPEN_QUESTIONS_AND_FOLLOWUPS.md` + `NEXT_ACTION.md`; it does not move a Scope cell** (it concerns server gating/metering, not a student surface's definition-of-done).

**#528: NO COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10. **Tutor / Learn** was already ✅ Built/Redesigned/Desktop/Mobile/Verified (MI 🟡); #528 adds a **new entry point** to it from app-wide shell chrome, which is reachability, not build state — the surface itself is untouched. **Home** is unchanged: the header fix is `DesktopShell` chrome that renders on *every* shell route, not a Home-surface change, even though Home's cards are where the trapped dropdown was most visible. No surface gained scope: `[FU-HUB-DROPDOWN-ZINDEX]` was a **known, already-logged defect being closed**, and the z-index ceiling correction is a technical constraint discovery inside chrome, not product scope. **MI cell unmoved on every row** — the rail entry surfaces the tutor, it does not surface MI, and the doctrine that **MI is navy-sidebar chrome only** is untouched.

(previous sync, #521) **NO COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10. Exam Trends was already Built/Redesigned/Desktop/Mobile/Verified all ✅; #521 is a **presentation-only** restyle to the current card grammar with **zero functionality change**, so it moves no cell - it deepens a surface that was already complete. **No scope was discovered on any surface.** The one new product-facing follow-up (`[FU-EVIDENCE-BASE-CLAIM-INCONSISTENT]`, inverted) is **copy scope on Welcome/config, not Exam Trends scope**, and both its targets are globally forbidden files. Notes cell updated below.

(previous sync, #515) **NO COMPLETION CELL CHANGES, and NO Scope cell changes.** Stated explicitly per §10. Lane by lane: **L1** is build/CI configuration with **zero product `src/`** — it touches no surface at all. **L2** is bank CONTENT quality (26 PYQ rows recovered from source, 1 corrupt duplicate retired) — it improves what Quick Practice / Worksheet / Chapter Test serve, but moves no surface’s build state; **Quick Practice** remains ✅ and the recovered rows now sit in the **student-QA queue**, the owner-ruled final content gate. **L3** fixes a live **Quick Practice** defect — the built-set toolbar’s “Refresh set” (and `Alt+R`) returned the identical questions — but that surface is already ✅ Redesigned/Built, so a defect repair inside a shipped surface flips nothing. **`PracticeControls.tsx` was not touched at all** (pure presenter; the defect was in the handler passed to it).

**Scope discovered — logged, but it does NOT move a Scope cell.** The garbled-bank damage class is **89 rows across 141 files**, not the briefed ~15 (~61 remain → `[FU-BANK-GARBLED-EXPANDED-SCOPE]`), and **`check:mojibake` is blind to the PUA codepoints that constitute it** (→ `[FU-MOJIBAKE-GATE-MISSES-PUA]`). This is **content-lane and tooling scope, not surface scope** — no product surface’s remit widened, so no cell moves to Settling.

**★ Three questions were UNSOLVABLE AS PRINTED and now are** — `PYQ-M-STAT-008`, `PYQ-M-2024-STAT-003`, `PYQ-M-2026-PROB-002`. A real student-facing quality gain on an already-✅ surface, which is exactly what this tracker does *not* capture; recorded in `CURRENT_STATE` §Section 2. Previous sync: `e19b2d1` (**#512 - THE OLD "TEACH ME" TUTOR DRAWER IS RETIRED FROM THE LIVE PRODUCT + ONBOARDING→HOME**: PR-1 of 2 of the tutor/onboarding retirement — **behaviour only, 7 files, +102/−110, ZERO file deletions**; owner byte-reviewed the pushed diff and **LIVE-VERIFIED all five checks**, incl. the referral credits-once path. **ONE completion cell moves: Tutor / Learn `Redesigned` 🟡→✅** — that 🟡 was held *explicitly because the old tutor was still live on Topic Hub*; it no longer is, so the surface is now genuinely the redesigned one. (`MI` stays 🟡 — a separate Stage-3 gap, untouched.) **Topic Hub** concept rows lose the "Teach me" button and keep their `/tutor` entry — no cell changes; **Login** gains the `/onboarding`→`/` re-point across all four live inbounds, already ✅ and live-verified. **This was a PRODUCT REMOVAL, not a cleanup** — "Teach me" was an *unconditional* button on every concept row sitting beside the new "Stuck? Ask", so students saw both. **The old-tutor FILES remain on disk** (now imported only by each other); deleting them plus sweeping the ~27 coupled ops scripts is **PR-2, NOT STARTED**, so `[FU-TUTOR-LEGACY-RETIRE]` is **HALF resolved**. **`topicHubMastery` UNTOUCHED — owner is holding that decision.** Scope discovered ⇒ §2a; no Scope cell moves (Topic Hub and Tutor were already Settling). Previous sync: `856d556` (**#511 - BANK MIS-BANDING CLASS (b) COMPLETE**: 223 genuine Section-D/E rows — **correctly banded all along**, unlike Class (a) — now carry CBSE `[N mark]`-prefixed `solutionSteps` summing exactly to their marks (validator: thin 220→**0**, bad-sum 3→**0**, compliant 1,137→**1,360**). 109 of them had held their whole solution in ONE run-on step. **NO product SURFACE moved and NO completion cell changes** — this is bank-content quality BENEATH every surface that serves D/E questions (CT / FM / QP / Worksheet / Topic Hub all read the same canonical bank, so each gets better marking schemes with zero UI change). Bank count unchanged at 8,584; every question field byte-identical (proven by a field-by-field deep-compare of the ASSEMBLED EXPORT across all 8,584 rows, not a diff grep). **`[FU-BANK-SCARCE-BAND-MISBANDING]` is now CLOSED end-to-end** (Class a = #504, Class b = #511). Opens `[FU-BANK-GARBLED-ANSWER-CLASS]` — the QUESTION-side twin (~15 rows with OCR-garbled `answer` fields + `PYQ-M-2026-CG-002`’s welded `questionText`), correctly a separate lane because #511 authors SOLUTIONS, not QUESTIONS. **No scope was discovered; no surface Scope cell moves to Settling.** Previous sync: `41277c1` (**#509 - FRESH-SET FIXED + THE VITEST GATE IS FULLY STRICT**: the Quick Practice scorecard's "Build a fresh set" now returns genuinely different questions (owner LIVE-VERIFIED), and all four red vitest suites are repaired with **every** `--exclude` deleted - CI now runs 60 files / 789 tests with no exclusions, so a red suite fails the build. Previous sync: `b810055` - **#505 - MOCKBUILDER FULLY DELETED**: the whole mock-builder feature is removed - HPQ "Mock basket" + StudyPlanPage "Quick mock" button + `buildMockBuilderUrl` + the command-palette "Build a Mock Paper" entry - plus A-1 the orphaned `mock_builder` paywall gate (UpgradeModal was advertising a deleted feature), A-2 the dead `utils/mockBuilder.ts` + its `syllabusGuard.ts` allowlist entry, A-3 the stale `sitemap.xml` URL; the `/mock-builder` -> `/practice-hub` redirect + `:356` nav-check KEPT. **HPQ's Mock-basket sub-feature was removed but NO product SURFACE moved** - HPQ stays Locked/live; the basket was defunct cruft that only fed the dead builder. Resolves [FU-MOCKBUILDER-FULL-DELETE]; opens [FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE] + [FU-HPQ-PREDICTED-MOCK]. Prior sync: `b810055` (**#504 - BANK MIS-BANDING (Class a) FIXED**: 44 bank rows relabelled off a bogus 5-mark Section-D to their true CBSE value — **37 MCQ/AR → A/1** (format unchanged ⇒ stay objective/binary), **7 short VSA → B/2** (PYQ-grounded, `solutionSteps` re-authored to the 2-mark scheme). Data-only + one shrink-only guard (`PACK_5MK_SHORT_BACKLOG` emptied). The count was 44, not the spec's ~76 — short-*prompt* genuine-`Long` proofs correctly excluded. **The question bank's CT/FM/QP/Worksheet Section-A/B/D banding is corrected; NO UI surface completion cell moves** (see §2a under Chapter Test). **CLASS (b) (~178 under-stepped genuine-5-mark rows) STILL OPEN.** Owner LIVE-VERIFIED; [FU-BANK-SCARCE-BAND-MISBANDING] Class (a) + [FU-AITIER-MARKS-MISMATCH] resolved. ⚠ trunk tip `b810055` also carries #505 (MockBuilder-delete, separate lane); the one-commit lag from #504's merge `b799952` is expected. Prior sync: `579822e` (**#503 - CI-VITEST GATE**: vitest (`src/**/*.test.{ts,tsx}`) now runs as a required step on the linux CI runner; 4 pre-existing red suites `--exclude`'d + booked as FUs. **NO product surface moved - this is CI/infra only, so no cell below changes.** Resolves [FU-CI-GATE-VITEST]. Prior sync: `7979a89` (**#501 - QP SCORECARD DENOMINATOR FIXED**: the scorecard "of N" now counts the DISPLAYED set (`filteredQuestions.length`), not the over-fetched pool (`questions.length`) - a full-page 5-MCQ set read "5 of 75", now "5 of 5"; feed-only, forbidden `ResultsScorecard.tsx`/`scorecardVariants.ts` untouched; owner LIVE-VERIFIED; [FU-QP-SCORECARD-ATTEMPTS-WIPED] resolved, [FU-QP-WRITTEN-BINARY-CHECK] logged. Only Quick Practice moved. Prior sync: `273cfe8` (**#490 → #491 → #493 → #495 — ★★ THE QP OVERLAY ON THE TUTOR IS LIVE** — the tutor⇄QP arc COMPLETE, owner LIVE-VERIFIED. Quick Practice is now hosted as an in-tutor overlay (the C&I twin): "Practise this" opens the real `PracticePage` over the dimmed tutor, filtered to the microconcept, scorecard in the panel, closing returns and the tutor quotes the score. ⚠ The arc shipped a production break — #490's nested `<MemoryRouter>` inside the app's `<BrowserRouter>` threw for every student; reverted (#491, byte-identical to healthy `0b22ee7`) then fixed (#493: `UNSAFE_RouteContext` reset + `<Routes location>`, no nested Router; nav contained via a `NavigationContext` override); #495 added the named return. `overlay === undefined` ⇒ BYTE-IDENTICAL; C&I unregressed; engine/persist/grader/fetch-filter zero-diff. Only Quick Practice + Tutor moved. Prior sync: `9edb939` (**#488 — ★★ QP MULTI-TOPIC PRESETS (shape 3c)** — a `≥2 topics` hub selection now produces a pooled-and-shuffled mixed set spanning all chosen topics [per-topic fan-out + merge + competency floor; owner LIVE-VERIFIED both Maths & Science]; single-topic BYTE-IDENTICAL [ternary-wrapped, gated `≥2 topics`], ZERO engine-service edits, `sessionRecords.ts` byte-identical [forbidden-file touch caught + reverted; `topicKeys` moved to the QP service]; only Quick Practice (PracticePage) moved. Prior sync: **#483 → #486 — ★★ THE QP A1 ENTRY REDESIGN IS REACHABLE + NAVIGABLE** — #481's preset entry is now reachable from the hub [#483 — `deriveArrivedTargeted` re-keyed on `source`: `source=practice`→presets, `source=tutor`/`targeted=1`→auto-build; the agent correctly deviated from the spec's literal `source==="tutor"` rule after mapping ~21 topic-bearing entrypoints it would have regressed] AND navigable both ways — browser-back [#485, a real `built=1` search-param history entry] and the breadcrumb "Back" CTA [#486] both return the built set to the preset chooser. ★ The honest two-step: #484 shipped a state-only same-URL navigate = a replace/no-op (RR #5362) that created no poppable entry and passed all gates + CI + 14/14 because the test never mounted a router — owner live-verify caught it, #485 fixed it with the search param + a `createMemoryRouter` test. Engine/presets/persistence/hub byte-identical throughout; only Quick Practice (PracticePage) moved. Prior sync: **#481 — ★★ QUICK PRACTICE A1: PROGRESSIVE-DISCLOSURE ENTRY + OPTIONAL TIMER LIVE — presentation-only [a preset = a bundle of the existing setCommitted* setters; the reshuffle/rotation engine, the filter wiring and persistQuickPracticeSession are byte-identical]; ⚠ the presets shipped correct-but-UNREACHABLE [gated on a topic-less direct visit that production never produces, since every route carries topic= → auto-build → owner live-verify caught it, not the green gates; the Piece-1 hub-reachable fix (re-gate on source) is IN FLIGHT]; only Quick Practice (PracticePage) moved this PR. Prior sync: #478 + #479 — ★★ THE TUTOR READS THE GRADED WORK**: on C&I overlay return the tutor now names the question AND the actual lost step — the question + graded per-step digest reach the model as one-shot `returnedWork` context [#478 seams; #479 flipped `RETURNED_WORK_DIGEST_ENABLED` ON after a live 28-call rubric-2 eval — additive, flag-on]. Only **Tutor** [return-opener carries question+digest] and **Check & Improve** [overlay `onClose` gained the graded-response arg] moved; no other surface did. Prior sync was `cca0a5d` — **#476 — ★★ THE TUTOR ⇄ C&I OVERLAY IS LIVE**: the tutor's "Get my attempt marked" CTA opens the real `DesktopCheckImprovePage` as an in-tree panel over the dimmed light tutor [Option A, responsive — right-slide `min(88%,920px)` desktop/tablet, full-screen `100dvh` mobile]; the student grades and the record is handed back via the existing `composeReturnOpener` — no navigate/poll/banner; grader/`SessionRecord`/`ResultsScorecard`/MI-52-anchor/`tutorRoundTrip.ts` byte-identical, overlay gate 24/24, convergence 92/92. **Only Tutor + Check & Improve moved this PR.** **Prior:** **#472 — ★★ C&I QUESTION-SIDE PARITY COMPLETE**: the question uploader gained the answer uploader's hands — `<EquationInput>`, a QR handoff in a new `"question"` mode, camera/files, and paste; a frozen five-site map was caught one **server** allow-list site short. Also #473 = cofounder skill v2.1. **Prior:** **#466 → #470 — ★★ THE CHECK & IMPROVE CONVERGENCE ARC IS COMPLETE.** Owner LIVE-VERIFIED at 360 / 768 / 820 / 1024 / 1440. C&I was two components [`DesktopCheckImprovePage.tsx` 2,734L + `pages/app/CheckImprove.tsx` 1,656L] switched by a route ternary on `isDesktop`; it is now **ONE fluid responsive component at every width**, and the mobile twin is **deleted**. **#466 `f895306`** the convergence [inverted mobile order killed, 5 purples → `PRIMARY_GREEN`, false "PNG or JPG" → canonical `UPLOAD_LIMIT_SENTENCE`, **13 `isNarrow`/`matchMedia` layout sites removed**, `CARD_BASIS = 340`] · **#468 `fd00377`** the twin deleted [re-land of the orphaned #467] · **#469 `7786966`** the gate that never ran [`checkout@v5` default depth 1 ⇒ MI + FORBIDDEN checks silently skipped every run; fixed with `fetch-depth: 0`, MI anchored to the fixed SHA `e8f75af`, and **a missing ref now HARD-FAILS in CI**] · **#470 `2c59dd2`** the mobile header [`flex: 1` = basis 0% ⇒ the `flexWrap` could never fire ⇒ 5-line title; `HEADER_TITLE_BASIS = 320`; title `clamp(22px, 6vw, 30px)`; lede deleted both widths; How-it-works recoloured + chevron; D4 completed]. **★ WHY — the thread, not a cleanup:** the tutor is to host **QP + C&I as in-tutor OVERLAYS**; C&I could not live in an 820px overlay because `useIsDesktop()` measures the **window, not the container** ⇒ the convergence was a **PREREQUISITE**. **★★ THE GATE NOW RUNS** — `MI: all 52 survivors are still present BYTE-IDENTICAL (permanent moat guard)` executes on trunk [63/63], first time in this repo’s history. **NO COMPLETION CELL REGRESSES OR NEWLY-COMPLETES** — C&I was already ✅ across the board [owner live-verify at five widths re-confirms Mobile ✅ + Verified ✅]; this is a **restructure + §2a DEPTH** on an already-built surface, so the row’s DESCRIPTION is rewritten, not its marks. **SCOPE DISCOVERED, logged in §2a + `DECISION_LOG.md`, C&I Scope stays `Settling`:** [1] the **13 `matchMedia` layout sites** in the "desktop" twin — the convergence was structurally larger than "delete a twin"; [2] **the CI gate that never ran** — a whole class of green-proves-nothing. **★ ONLY CHECK & IMPROVE MOVED** — Tutor, Quick Practice, Worksheet, HPQ, Full Test, Topic Hub, Home, Me/Progress, Landing, Login are all untouched this arc. **★★ THREE LESSONS [full text in SESSION_LOG]:** the stacked-PR **orphan trap** fired three times [squash-merge + a live stacked base = a merge into a branch nobody sees; only `git merge-base --is-ancestor` catches it]; **an honest skip in CI is still a green build** [if a check matters, its ABSENCE must fail — the 2nd gate in this repo to silently never run]; **naming a failure mode does not immunise you** [the spec was wrong nine times, every correction from running a command]. ⚠ **[FU-CI-RETARGET-NO-GATE]:** `gh pr edit --base` fires `pull_request:edited`, which `quality-gate.yml` ignores ⇒ a retargeted PR keeps its GREEN check from the old base. **Branch hygiene this session: five stale branches deleted [local + remote] under owner authorization; owner asked to enable auto-delete-head-branches.**) _Prior sync `50783e7`:_ (**#464 — ★★ THE TUTOR SAYS THE REAL NCERT PAGE IS THERE; the NCERT arc #457 → #459 → #464 is COMPLETE. Owner BYTE-REVIEWED, then LIVE-VERIFIED all FOUR probes: marked concept → page mentioned UNPROMPTED on the same turn as the signal · unmarked concept → total silence · NO invented page number/chapter/link · a topic with ZERO pages → no NCERT reference of any kind (the `anyNcertPage` gate, confirmed in the LIVE model, not just a static render).** **1 file, `tutorSystemPrompt.cjs`, +56/−7 — PROMPT TEXT ONLY.** #457 filled the data (65 rows carry `ncertPage`) → #459 let the page **win** the panel → **#464 makes the tutor SAY it.** ★ ***An affordance nobody knows about is not an affordance*** — the page sat behind a button a 15-year-old had no reason to look for, on a concept they had no reason to think had one. `hasNcertPage` had reached the prompt layer since #457 and **nothing read it** (the code said so itself at `routes/tutor.cjs:101`); `figurePanelBlock` now marks each carrying option `[real NCERT page available]` and tells the tutor to say so in plain words. **★★ RAIL 1 — MENTION ONLY ALONGSIDE THE `[[figure:<key>]]` SIGNAL:** the page renders **inside** the explanation panel (`ExplanationPanel:182` — its button, or the panel body itself) and `TutorPage:185` gates that panel on **`showPanel = panelOpen && !!resolvedVisual`** ← the model's own signal ⇒ **a mention without the signal describes a button that is NOT on the student's screen — a FAKE AFFORDANCE**, the species this codebase refuses everywhere. *Coupling is the only way the mention is true 100% of the time — and it was **NOT in the dispatch**; it came from tracing the affordance to the UI.* **★★ RAIL 2 — NEVER A PAGE NUMBER, CHAPTER OR LINK (the more important one):** the model is told only **THAT** a real page exists, never **WHICH** (`normalizeFigures` whitelists exactly `{key,label,hasNcertPage}`; `resolveConceptVisual` alone decides `kind:"ncert"`) — ★ **telling a model a page exists is an open invitation to guess its number, and a plausible-but-wrong number is WORSE than no mention: it sends a student hunting through their REAL textbook for something that is not there.** **Do NOT pass the page data through "to be more helpful" — that inverts a deliberate architectural split.** **Wording holds whichever body wins** (`resolveConceptVisual` attaches `ncertPage` **regardless of body**, so the page is reachable as the panel's body *or* its button, and the model **cannot know which**) ⇒ *"right there in the panel"*, never *"there's ALSO a page"*. **Plus an honesty fix one line up:** *"have a curated, NCERT-aligned diagram"* was **FALSE for page-only rows** (`catalogueFiguresForTopic` admits a page-and-no-figure row) → *"a diagram, the actual page, or both"*. **★★ THE HARNESS CAUGHT A BUG A RENDERED CASE COULD NOT:** the directive was first emitted **UNCONDITIONALLY** ⇒ on a topic with **no** pages the prompt would describe a marker **appearing nowhere in its own list** — **the fake-affordance bug ONE LAYER DOWN, built in while congratulating ourselves for catching the first one**; gated on `list.some(f => f.hasNcertPage === true)`. ★ **Reading the block would never have caught it — the MIXED case rendered perfectly** ⇒ ***one rendered example is not coverage: assert the ABSENT cases.*** **★★ EVERY GATE WOULD PASS IDENTICALLY ON TERRIBLE WORDING — they do not read English** (rendered+read · 14/14 structural harness · tsc · 190/190 · ops 73 rows · mojibake · `scope:guard lanes=product` · `diff --check`); ⚠ **a first tsc run printed a FALSE GREEN (`TSC EXIT: 0`) because `$?` after a pipe reports `tail`'s status — run tsc BARE** (*the 4th green-that-proved-nothing this session; self-inflicted*). **NO COMPLETION CELL MOVES** — the Tutor row was already ✅ Built; §2a **DEPTH**. **★ The Tutor's `Verified` cell is NOT re-claimed** — this pass covered **the NCERT mention**, not the Tutor's whole live checklist; *the standing #444 precedent, held to the last PR of the night.* **⚠ LEFT OPEN — [FU-TUTOR-CJS-STALE-PLUMBING-COMMENT]:** `routes/tutor.cjs:101` still reads *"plumbing only today: `figurePanelBlock()` does not read it yet… Using it is the tutor-round-trip lane's sequenced task"* — **#464 made that FALSE**, so it is now **a SPENT INSTRUCTION LEFT IN PLACE, and it is the very comment that dispatched #464**: grep `hasNcertPage`, land there, conclude the work is undone, redo it. ★★ **The #451/#454 ruling verbatim — STRIKE A SPENT CHECK IN PLACE; a stale instruction is worse than none because it LOOKS LIKE DILIGENCE.** Comment-only; **PRODUCT file ⇒ owner-approved product PR** (could not ride the docs-only PR that logged it, §8). *Found by re-verifying #464 on trunk before writing these docs — **not** by review. **Third instance tonight, in a third medium**: #451/#454 a product instruction → #462/#463 a cross-lane docs claim → #464 a code comment. **The disease does not care which file it lives in.*** **★ NEXT SESSION (specced, deliberately not tonight's): QP + C&I as IN-TUTOR OVERLAYS reusing the real pages VERBATIM** ⇒ **[FU-TUTOR-ROUNDTRIP-COUNT-5] + [FU-TUTOR-WAITING-BANNER] REMAIN HELD** (that architecture makes the round-trip **banner/count-link mechanism secondary**; building either now risks throwing it away — *a HOLD with a reason*). **Branch cleanup: the owner does ONE sweep across everything accumulated tonight — no agent action (§3).**) _Prior sync `7be651d`:_ (**#460 — A STUDENT WHO ASKS TO PRACTISE GETS THE HAND-OFF. Owner BYTE-REVIEWED, then LIVE-VERIFIED all THREE probes: direct ask → CTA · _"Can you give me an example?"_ → taught, NO CTA (the boundary held) · offer→agree → CTA unregressed.** **1 file, `tutorSystemPrompt.cjs`, +13/−2 — PROMPT TEXT ONLY.** `[[offer:practice]]` fired on exactly ONE turn — the tutor's own offer — so a student who said *"I want to try a few questions"* got a reply and **no button**; the app could route them only if the **tutor** thought of it first. ★ **The ask is stronger evidence of readiness than the offer ever was.** Now: **(a)** the offer turn **or (b)** the turn answering a direct ask. **★★ THE DISPATCH POINTED AT A GATE THAT DOES NOT EXIST** — it named `useTutorSession.ts`, which only **ATTACHES** the tag (`:345`); the real gate is **`TutorPage.tsx:356`**, firing on **tag PRESENCE** with **no agreement-state condition anywhere** ⇒ the restriction lived **entirely in the prompt's English** ⇒ prompt-only. ★ **Editing the named file would have INVENTED a client-side coupling the design deliberately kept server-side** — *carry the question, not the expected answer; the owner verified both claims in the code before approving.* **★★ THE BOUNDARY — #442: QP practises, the Tutor teaches.** Loose widening **inverts it** the first time a student asks *"what would a question on this look like?"* and is pushed to Quick Practice instead of answered ⇒ (b) drawn **narrowly**, teaching phrasings **enumerated by example**, **cross-referencing** the existing WORKED EXAMPLES block so the two **cannot drift apart**, and **★ ambiguity FAILS CLOSED** (*"treat it as a teaching request and emit NO tag"*) — **a missing CTA costs one more sentence; a wrong CTA pushes someone who wanted an explanation into a practice set** (*#456's honest-or-silent, applied to a prompt rule*). **★★ EVERY GATE WOULD HAVE PASSED IF THE WORDING WERE TERRIBLE** — tsc/matrices/mojibake **do not read English**; the only check with power was **rendering the block through `buildTutorSystemPrompt` and reading it**, which proves it *renders*, not that it *works* ⇒ **a prompt is only verified by a model reading it**, so prompt changes need live-verify MORE than code changes. *(Third instance tonight of a green gate proving less than it appears — with the others: an unrun suite, and `scope:guard` returning `no changes` on a clean tree. Contrast: here it returned `lanes=product` and DID inspect a real diff — same gate, opposite evidentiary value.)* **NO COMPLETION CELL MOVES** — the Tutor row was already ✅ Built; §2a **DEPTH**. **★ The Tutor's `Verified` cell is NOT re-claimed** — this pass covered **the CTA trigger**, not the Tutor's whole live checklist (#448's Stage-3 items remain pending on that row); *the standing #444 precedent, held again.* **✅ #457 + #459 ARE DOCUMENTED — by #461 (the `27e6ec2` sync, nested directly below). CORRECTED BY #463:** this sync originally claimed they had **NO handoff docs and that the catalogue lane owed them** — **true when written, FALSE within the hour** (#461 merged mid-write and paid that exact debt). ★★ **The correction was written but NEVER PUSHED** — it sat on an unpushed local commit behind a `--force-with-lease` approval that was **requested and not granted**, while the conflict was resolved **in the GitHub UI from the pre-correction commit** and merged ⇒ **the false claim went live on trunk in SIX files.** ***A correction that is not pushed does not exist*** — **if a claim you ALREADY know to be false is sitting in an open PR, SAY SO; that outranks waiting politely for approval on the mechanism that would fix it.** ★ **The 13th stale-base catch and the FIRST DOCS-vs-DOCS one — a NEW COLLISION CLASS** (two docs lanes prepending to the same six files; expect it whenever two lanes finish within the hour). ★★ **That same UI merge ALSO DUPLICATED this file's `**Home:**` header** — two competing "Trunk at last sync" lines (`be200cb` + `27e6ec2`), each carrying a **full parallel history**, against this file's **one-Home-plus-nested-`_Prior sync`** convention; **#463 collapsed it** (the two tails were verified **byte-identical** before chaining). ⇒ *a UI merge of two prepend-style docs lanes does not merely pick the wrong text — **it can break the file's structure, and no gate reads these files.*** **Re-verify every cross-lane claim AT REBASE.** **NEXT — [FU-TUTOR-NCERT-PROACTIVE-MENTION] UNBLOCKED:** ★ **`hasNcertPage` VERIFIED IN CODE, not inferred from "#457 landed"** (`conceptVisualCatalogue.ts:226`/`:253` → `tutorClient.ts:50` → `tutor.cjs:111`, coerced `=== true`); ★★ **the code names its own seam at `tutor.cjs:101` — _"plumbing only today: `figurePanelBlock()` does not read it yet"_** ⇒ the work is `figurePanelBlock()` (`tutorSystemPrompt.cjs:226`); ⚠ **`normalizeFigures` REBUILDS each option at the trust boundary — an un-whitelisted field is silently dropped**; ★ **never make the student ask for the page — a 15-year-old will not know the trigger phrase.** **★★ HELD, do NOT build:** `count: 5` + the "tutor is waiting" banner / scorecard-return-row, pending the **overlay-architecture investigation** (QP + C&I may become **in-tutor overlays reusing the real pages verbatim** ⇒ the mechanism becomes **secondary**).) _Prior sync `27e6ec2`:_ (**#457 + #459 — ★★ THE NCERT PAGE ARC: DORMANT → LIVE → WINNABLE.** `084442b` = #457's squash. **This sync PAYS #457's docs debt, which #458 recorded as owed by that lane.** Owner BYTE-REVIEWED both pushed diffs, then **LIVE-VERIFIED ×3** — maths **p.11** (polynomials) · science **p.132** (heredity) · **electricity · Ohm's law** (the inline `ncert` body). *Different subjects, Storage paths and offset entries ⇒ the pipe is reachable **generally**, not for one lucky chapter — and the pages landing on correct CONTENT validated the verification method behind all 65, not just the two clicked.* **#457** = pure data: the affordance was **BUILT AND DORMANT, not missing** (`ExplanationPanel` already rendered the button whenever a row carried `ncertPage`; **zero of 54 rows had one**) ⇒ **54→73 rows**, **65** with a page, coverage **13→22 topics**; `data.ts` **`306 added / 0 deleted`** — git *proving* the 54 originals untouched. **#459** removed the ceiling `resolveConceptVisual`'s own comment stated (*"offered ALONGSIDE the body ... NOT as the body itself"*) — a **whole-chapter interactive outranked an exact page at ANY fit**; new priority **in-play exam figure → real figure → NCERT page → interactive → gap** (**15 of 73 rows change**), fail-closed to the honest gap when Storage doesn't answer. **NO COMPLETION CELL MOVES** — the Tutor row was already ✅ Built; this is §2a **DEPTH**, exactly like #456/#454/#451/#447/#445. **★ The Tutor's `Verified` cell is NOT re-claimed** — the owner verified **these three paths**, not the Tutor's whole checklist, and Stage 3's own pending items stay pending. *The standing #444 precedent, held again.* **★★ THE CATALOGUE IS TWO FILES AND ONLY ONE SHIPS** — `handoff/curation/…curated.ts` is imported by **NOBODY** (app tsconfig includes only `src`); the wired copy is `conceptVisualCatalogue.data.ts`. **They had ALREADY drifted** (#448's gap-fill rows + the label fixes lived only in `data.ts`) ⇒ always re-sync **curated ← data**; nothing enforces it ⇒ **[FU-CATALOGUE-SYNC-GUARD]** — *it rotted in ONE PR cycle.* **★★ THE REPO'S OWN NCERT PAGE DATA IS UNTRUSTWORTHY — open the PDF:** a spec's `page_pdf` is **0-based in some specs and 1-based in others** (25/62 off by one; **Light's is plain wrong**), the **`source_ledger` misplaces electricity** (series 192→**182**, parallel 186→**185**, Ohm's law 176→**175**), and the field is named **three ways**. **★★ PHOTOSYNTHESIS IS A VOCABULARY GAP, NOT A COVERAGE GAP** — no such `boardEssentials` row exists and CI hard-fails a non-live label ⇒ **the gate did its job by REFUSING**; same shape as the human brain ⇒ [FU-TUTOR-VOCAB-BRAIN-ROW]. **39 concepts checked and REFUSED** (the trophic pyramid shows *feeding levels*, not "ecosystem components" — the tempting stretch). **★★ [FU-CI-GATE-VITEST]'s CEILING WAS WRONG — CHEAP, not hard:** vitest **runs on Windows** (drop the stripped `@rollup/rollup-win32-x64-msvc` into rollup's own `node_modules`; **92/92**, nothing committed) ⇒ **the real blocker is that nobody wired vitest into the linux CI job that already exists and already works**; the new cases were **mutation-tested** because a `if (!row) return` guard makes a test pass while asserting nothing. **★ `scope:guard` FAILED benignly on #457** — every lane in `repo_boundary_policy.json` is relative to `lazytopper/` so repo-root `handoff/` is `[unclassified]`; the near-miss that hides it is **`_handoff/`** (leading underscore) ⇒ [FU-SCOPE-GUARD-HANDOFF-LANE]. **NEXT:** the NCERT proactive-mention prompt fix — **UNBLOCKED, the field is CONFIRMED to arrive** (`hasNcertPage` survives `normalizeFigures`, which REBUILDS `{key,label}` and would otherwise drop it by construction); **prompt-only — the UI alone gates the button; do NOT feed the page to the model.**) _Prior sync `084442b`:_ (**#456 — THE TUTOR READS QUICK PRACTICE'S GRADED WORKING; squash `dfe3144`, live trunk `084442b` because #457 landed on top mid-docs-write — the 12th stale-base catch, the second in two hours; #457's docs are owed by THAT lane. Owner BYTE-REVIEWED the pushed diff, then LIVE-VERIFIED: _"it does correctly identify the mistakes I made."_** The practice return-opener now names **where** a mark went, not just how many — reading QP's own durable session record (#436), whose payload carries the **same grader's** per-step detail because **QP's written-working path runs the same grader as C&I**. *The detail already existed; nothing was reading it.* **NO COMPLETION CELL MOVES** — the Tutor row was already ✅ Built; this is §2a **DEPTH** on an existing surface, exactly like #454/#451/#447/#445. **★ The Tutor's `Verified` cell is NOT re-claimed** — the owner verified **this round-trip leg**, not the Tutor's whole live checklist (and #448's Stage-3 verify items remain pending on that row). *The standing #444 precedent, held again.* **★★ TWO VOCABULARIES:** the pending marker says `"practice"`, the record says `"quick-practice"` ⇒ the existing `matchReturningRecord` could **never** match a QP record — silently, forever, **with every static gate green**. Mapped via a documented constant in a separate matcher; **the marker is NEVER renamed — it is live persisted state** (`tutorSessions/{uid}/topics/{topicKey}`) and renaming strands in-flight round-trips (*same species as #448's `conceptKey` rule*). **★★ THE RECORD IS NOT ALWAYS WRITTEN** — QP writes it **only at the scorecard** (`sessionFinished || allDone`; **no unmount hook, by owner ruling**) ⇒ a student who does 2 of 5 and taps back has **none**, while `practiceInsights` attempts exist for **every** answer ⇒ **record = richer, attempts = further reach, neither subsumes the other** ⇒ the chain is **ADDITIVE (record → attempts → nothing)** and `composePracticeReturnOpener` is **byte-unchanged as the honest floor**. **★ A step's marks are NEVER quoted** — the #445 objective clamp zeroes them **by design** (the mark lives at answer level), so quoting one reads as *"you scored nothing"*; keep the annotation, drop the mark — **exactly what the C&I/worksheet views already do**. **★★ OWNER RULING, general:** *any composed opener that has to reach for something to say about incomplete data is manufacturing insight the data doesn't support — **honest-or-silent beats a softened fabrication***; the composer returns `null` on every thin-data path (MCQ-only / no quotable step / no marks / no payload / unreadable). **★★ TWO GATES THAT READ PASS WHILE PROVING NOTHING — ONE SPECIES, owner-ruled into the [FU-CI-GATE-VITEST] case, not a footnote:** **vitest ran NOWHERE** (win32 can't — rollup's linux-pinned binary — **and it is not CI-gated**) ⇒ the 18 added cases execute nowhere, indefinitely — *the danger is not that tests break, it is that **a test file borrows the authority of a passing suite without ever being run**, in every diff, every review, every handoff doc*; **`scope:guard` returned `SCOPE_GUARD_OK (mode=product, no changes)`** post-rebase — **a green string from a gate that inspected nothing** (it reads the *working-tree* diff; a committed tree is clean) — *a gate that returns green without inspecting the thing you think it inspected doesn't merely fail to prove, **it pays out the feeling of proof***. **The workaround (`import type`-only ⇒ `tsc` emits standalone ⇒ driven from plain node, 24/24 against the REAL compiled logic) was LUCK, not a strategy** — most of this repo's logic has real runtime deps and no such hatch ⇒ **ships on argument, not execution.** **★ TWO-DOT `git diff` vs a MOVED trunk reports other lanes' merged work as YOUR deletion** (QR's `DesktopCheckImprovePage.tsx` at −47) ⇒ **always three-dot for own-scope review**; trunk moved **three times** across this one lane. **★ The rebase force-push was ASKED FOR, NEVER INFERRED** — §3 marks `push --force` *never auto-approve*, and *"rebase and open the PR"* does **not** authorise it by implication; the owner verified the remote state, then approved. **NEXT:** widen `[[offer:practice]]` so a **direct student ask** fires the same sentinel (dispatched) → the NCERT proactive-mention prompt fix (**blocked on `hasNcertPage` reaching `catalogueFiguresForTopic`; #457 landed — CONFIRM the field in code before starting**). **★★ HELD — do NOT build:** the hardcoded `count: 5` and the "tutor is waiting" banner / scorecard-return-row, both pending a **separate overlay-architecture investigation** (QP + C&I may become **in-tutor overlays reusing the real pages verbatim** ⇒ the banner/count-link mechanism becomes **secondary**); *a HOLD with a reason — do not "just fix" them because they look like one-liners.*) _Prior sync `a8be752`:_ (**#454 — ★★ THE QR LANE IS COMPLETE. The last wire (Check & Improve) is LIVE; owner BYTE-REVIEWED the pushed diff, then LIVE-VERIFIED.** **THE ARC — do NOT redo any of it:** **#441** (`9ebb87c`, the channel; **ONE wire lit THREE surfaces** — CT in-test, CT result, Full Mock — because `ChapterTestUploadPanel` is shared: *wire the shared component, not each page*) → **#443** (`5aaaeec`, hardening + the **live pre-existing** unspendable "5 MB" ⇒ `uploadLimits.ts` @ 3.5 MB) → **#447** (`d99c14d`, QP + HPQ + TopicHub via the shared `SolutionChecker`) → **#451** (`c132f27`, **the C&I guard that never existed** — not a wrong ceiling, **NO ceiling**) → **#454** (`a8be752`, C&I, 1 file +47/−0, **desktop-only**). **NO COMPLETION CELL MOVES** — C&I / QP / HPQ / TopicHub / CT / FM / Worksheet were all already ✅ Built; the whole arc is cross-surface **DEPTH** on existing surfaces (§2a), exactly like #353/#344/#420. **★ NO `Verified` CELL IS FLIPPED OR RE-CLAIMED ANYWHERE IN THIS ARC** — the owner verified **the QR** (and #451's guard) on those screens, **never any surface's OWN live-verify checklist**; flipping a surface's Verified on someone else's pass would be over-claiming. **This is the standing #444 precedent (Full Mock), held consistently across #447, #451 and #454.** **#454's shape: `mode={isMultiQuestion ? "document" : "photo"}`** — ★★ **the FU's own `mode="photo"` was WRONG-SHAPED: C&I is BIMODAL** (multi-question = the answers to a WHOLE PAPER, one multi-page PDF per the page's own `:1765` comment ⇒ `"photo"` there is exactly the *shoot-page-1-and-believe-you-are-done* failure `mode` exists to prevent). `isMultiQuestion` (`:756`) settles on the QUESTION upload, **before** the answer upload is reachable ⇒ no race. Owner live-verified the **multi-question PDF-leading copy**. **Mobile got NO QR — correct:** `QrAnswerHandoff` → `useIsDesktop()` → null <1024px; a QR on a phone is meaningless. **★★ THE TWO LESSONS THIS ARC EARNED (apply to every future FU): (1) CARRY THE QUESTION FORWARD, NEVER THE EXPECTED ANSWER** — two-for-two here (*"a THIRD 5 MB constant"* that did not exist because the bug's SHAPE was *no guard at all*; *`mode="photo"`* on a bimodal host). **Neither was careless — both were true when written and had ROTTED. A stale instruction is worse than none: it looks like diligence** ⇒ **strike a spent check IN PLACE.** **(2) CHECK WHAT THE ACTUAL HOST RENDERS, NOT THE SHAPE OF THE LAST WIRE YOU BUILT** — #447 needed **MORE** state than a naive copy (a QR PDF would render broken in an `!isPdf`-gated `<img>`); #454 needed **LESS** (no preview, 3 fields). Both wrong directions, one cure. **Lane CLOSED.** Not in its hands: [FU-QR-STORAGE-LIFECYCLE] (owner infra) · [FU-GRADER-5MB-COPY] + new **[FU-GRADER-COULDNOTREAD-REASON]** (the "Couldn't read" chip is one generic message because the grader returns only a boolean — both are the FORBIDDEN grader ⇒ ONE batched owner-approved pass; owner-found live-verifying #454, **not a regression**) · [FU-UPLOAD-GUARD-CONVERGE] · [FU-QR-CI-QUESTION-PHOTO] · [FU-CI-DROPZONE-PDF-COPY]. **Branch cleanup: the owner does ONE sweep** (6 branches + 4 worktrees) when ready — never auto-approved (§3).) _Prior sync `c132f27`:_ (**#451 — CHECK & IMPROVE: THE UPLOAD GUARD THAT NEVER EXISTED. Owner BYTE-REVIEWED the pushed diff, then LIVE-VERIFIED.** **PR 1 of 2** (3 files: `uploadLimits.ts` +70 · `DesktopCheckImprovePage.tsx` +51/−6 · `CheckImprove.tsx` +54/−6). **C&I had NO client-side upload guard AT ALL — not a wrong ceiling, NO ceiling:** neither page read `file.size`, neither imported `uploadLimits`, all four inputs went straight to FileReader→base64→grader — **live on real students, desktop AND mobile, independent of QR**. **SIZE:** a 10 MB PDF hit `readJson`'s 5 MB body cap. **TYPE:** `accept="image/*,application/pdf"` vs the server's exact `{jpeg,png,pdf}` (`mentorImageSupport.cjs:3`) ⇒ a WEBP/GIF/BMP passed the picker and died server-side. Both = the forbidden **"uploaded, then dead"**; both now refused **at the picker**, with the copy+constants of the panels #443 fixed. **★ `accept` is a HINT, not a guard** (every OS dialog has an "All files" escape) ⇒ **no `accept` change, no server change, no new number**. **ALL FOUR sites** — the question photo rides the SAME request to the SAME body cap. **NO COMPLETION CELL MOVES** — C&I was already ✅ across the board; this is **§2a bug-fix DEPTH** on an existing surface (like #348/#420). **★ The C&I `Verified` ✅ is NOT re-claimed on this pass** — the owner verified **the upload guard**, not C&I's whole live checklist; the row's own text still carries its pending items. *(Same #444 precedent that held for QP/HPQ/TopicHub under #447 — never flip a surface's Verified on someone else's pass.)* **★★ THE LESSON, worth more than the fix — CARRY THE QUESTION FORWARD, NEVER THE EXPECTED ANSWER:** the carried instruction was *"look for a THIRD copy of the 5 MB constant"* — **there was none, and that was the CORRECT result of a REAL bug**, because the bug had a different SHAPE (no guard at all). Run it literally ⇒ find nothing ⇒ report *"C&I is clean"* ⇒ **close a live bug as a pass.** The question that worked: *"what does C&I ENFORCE?"* **★ Shared `checkUploadFile()` in `uploadLimits.ts`, not 4 more inline copies** (that file's mandate is literally "THE ONE PLACE … so the number and the words a student reads can never drift apart"); behaviour+copy verbatim, duplication not ⇒ new **[FU-UPLOAD-GUARD-CONVERGE]** (CT/Worksheet keep their inline copies; behaviour-neutral, own PR). **★ `subject` REQUIRED with no default** (mirrors `QrAnswerHandoff`'s `mode`) — 2 of 4 sites are QUESTION inputs, so verbatim *"…photo of your answers."* would have told a student to photograph the wrong thing. **★★ The refusal does NOT reuse the grade-failure channel** — desktop's `errorMessage` hard-codes *"Press Retry to call the grader again."*, a lie for a file that never reached the grader ⇒ dedicated per-input error states. **★ [FU-SOLUTIONCHECKER-STALE-ANSWERTAB]'s C&I question ANSWERED: C&I is IMMUNE** (both grade paths are plain `async function`, not `useCallback`) ⇒ that FU is **SolutionChecker-specific, not a family**; C&I is safe **because it never reached for memoization**. **NEXT: [FU-QR-CI-WIRE] (PR 2 of 2) — the last wire, DESKTOP-ONLY** (mobile gets the guard, no QR — `QrAnswerHandoff` returns null <1024px); ⚠ do NOT re-run the spent 5 MB-constant check. **10th stale-base catch** (docs #450 mid-build ⇒ rebased onto `13fc1b0`, gates **re-run**). ⚠ **#452 MERGED while this docs PR was being written (the 11th catch, an hour after the 10th)** — product-only, zero overlap; rebased onto **`a9798e7`**. **The live trunk is `a9798e7`+, not `c132f27` (that is only #451's squash).** **Branch cleanup ON HOLD** (§3).) _Prior sync `0e42e16`:_ (**#448 — TUTOR STAGE 3: THE EXPLANATION PANEL is LIVE. D-TUT-13 closed; the fresh tutor's 3-stage build is DONE (Stage 1 + 2 + 3 all live).** The tutor could teach trigonometry without ever showing a triangle; now it shows the right diagram — **or honestly shows none**. Panel splits on desktop / overlays on mobile (Stage 1's scaffold already encoded both); resolves a concept **exact-match-or-nothing (D-TUT-15)** — unknown concept → nothing, **never a wrong figure**, never `concepts[0]`. The model signals a diagram via the **`[[figure:<conceptKey>]]` sentinel** (mirrors `[[offer:…]]`; server-stripped + validated against the topic's **closed curated set** ⇒ a hallucinated key yields **no panel**). **Interactives are an OFFER, never auto-embedded** (19/54 rows' best asset is a whole-chapter interactive). **5 of 7 hard gaps filled as committed `.svg`** — **NCERT-provenance-traced, 3 traced / 4 original, each labelled** (*"NCERT drew it" and "we drew it" are different claims*). **★★ D-TUT-16's AI-diagram cache DELIBERATELY NOT BUILT** — it mirrors `stepSolution.cjs`, which **no-ops in prod** ⇒ as specified it would **pass every gate while regenerating an unreviewed diagram per student**; gaps offline-authored instead. **★★ The curated catalogue's own header LIED** (`conceptKey = slugified conceptLabel` is false for **46/54** rows) — slugifying the live label would have **silently blanked 85% of concepts** ⇒ lookup on the EXACT label / the STORED key, never a re-derived slug. `buildTutorPath` gained an **optional** `questionId` seam (omitted ⇒ byte-identical). **NO COMPLETION CELL MOVES beyond the Tutor row's text** — this is the Tutor surface's own last major piece (§2a depth elsewhere: none). **★ `Redesigned` stays 🟡 deliberately** — the fresh engine is complete but **the OLD tutor is still live on Topic Hub** (`ConceptTeachDrawer` mounted by `ConceptSpine.tsx:692` + `TopicHub.tsx:1789`), so [FU-TUTOR-LEGACY-RETIRE] must close first; its "dead files" premise was **verified WRONG** — only `TutorDrawerV2` is dead. **★ `Verified` ✅ is carried from Stage 1+2's own pass and is now PARTIALLY STALE — Stage 3's live-verify (atmospheric refraction + the reactions scheme) is PENDING**; not flipped either way, per the standing rule that a Verified cell moves only on that surface's own pass. **★ NEW STRUCTURAL CONFLICT CLASS:** two lanes each adding an ops check **always** collide on `package.json`'s script line + `test:matrix:all` chain — **always additive, never a real collision**; do not re-diagnose. _Prior sync `d99c14d`:_ (**#447 — QR PR-2: SCAN-TO-SEND is LIVE on QUICK PRACTICE + HPQ + TOPIC HUB, owner LIVE-VERIFIED on the deployed app (all four checks green).** **ONE file (`SolutionChecker.tsx`, +62/−7), ONE wire, THREE surfaces** — QP + HPQ + TopicHub all render `SolutionChecker`; the #441 channel reused verbatim. **NOT C&I** (it owns its own upload code; `DesktopCheckImprovePage:1714` is a COMMENT — re-verified at `d99c14d`) ⇒ [FU-QR-CI-WIRE] is the last wire. **NO COMPLETION CELL MOVES** — Quick Practice / HPQ / Topic Hub were already ✅ Built; this is cross-surface **DEPTH** on existing surfaces (§2a), exactly like #441/#443, #353, #344 and #420. **★ Their `Verified` cells are DELIBERATELY NOT FLIPPED** — the owner verified **the QR** on those screens, **not each surface's own live-verify checklist**; flipping a surface's Verified on someone else's pass would be over-claiming. **This is the same call #444 made for Full Mock, and it is the standing precedent.** **Seam contract honoured:** `mode="photo"`, attached as a **sibling of the dropzone INSIDE the upload panel — never a third peer**; 360px safe twice over (two `flex:1` peers unchanged AND `QrAnswerHandoff` returns null <1024px). **★★ The CT wire was NOT copy-pasteable** — the phone's picker keeps `accept="...,application/pdf"` in EVERY mode (`capture` only hints, it does not restrict) ⇒ a PDF can arrive in `"photo"` mode, and since `SolutionChecker` has an `imagePreview` branch gated on `!isPdf` it needed the **full FIVE-field tuple** or a QR PDF renders broken in `<img>` (owner verified this exact case). **The QR-session reset needed NO code** — `!hasFile` gates the mount ⇒ delivery unmounts, clearing remounts fresh. **#447 also closed `SolutionChecker`'s OWN 5 MB copy lie** → `uploadLimits.ts` (3.5 MB). ★ **NOT a surface #443 missed** — [FU-QR-SOLUTIONCHECKER-WIRE] was logged **BLOCKED** because the QP lane owned the file when #443 shipped; #443 correctly scoped to the three host panels then free. **SolutionChecker was the one correctly HELD BACK for PR-2 — the seam contract WORKING AS DESIGNED, not a lapse.** New **[FU-SOLUTIONCHECKER-STALE-ANSWERTAB]** (latent, pre-existing #436: `handleCheck` reads `answerTab` at `:343-344` but omits it from its deps at `:404` ⇒ the send can silently disagree with the screen — the exact failure the gate's own comment says it prevents; needs gate-vs-deps reasoning **and a negative test proving it fails pre-fix**). [FU-SOLUTIONCHECKER-TEXT-XOR-IMAGE] decided for QR's purposes (tab-gated ⇒ moot, **no data-loss path shipped**) but stays open on its original terms. **Branch cleanup ON HOLD** at the owner's instruction.) _Prior sync `ad2a9b2`:_ (**#445 — GRADER `objective` FLAG (§2) + ATTEMPT-DEDUP `mode` DROP (§4b), owner LIVE-VERIFIED on the deployed app.** Two bugs, ONE root: **nothing client-side could tell an objective question from a subjective one** — hence both the "+0 marks" chip AND the attempt double-count. **NO COMPLETION CELL MOVES** — Quick Practice / Check & Improve / Worksheet were already ✅ Built; this is a **grader-correctness + display fix across them** (§2a DEPTH), exactly like **#348**, which was the same shape. **§2:** the grader has always (PR-348) zeroed per-step marks on an objective question BY DESIGN — the whole 0-or-full mark lives at **ANSWER level** — but never SAID so, so five sites printed "0 marks / +0" per step under a "Full marks 1/1" header, reading as *the student scored 0 on every step*. One **additive** `objective` field from **BOTH** grader functions (`handleCheckSolution` + `normaliseStructuredResult`, the keep-in-sync pair, **patched together**) → five chip sites **suppress the chip, KEEP the annotation**. **Gated at the VIEW, not grade-time** (stored scorecards froze the old 0s; pre-`ad2a9b2` ones carry no flag → old chip, honestly stale, never rewritten). No score change; **subjective byte-identical**. ★ **The flag had to reach FURTHER than the five chips** — through the TYPES they render (`WorksheetQuestionGrade` `aiClient.ts:407` + `CiGradedQuestion` + four print-props builders); the client parse is a **generic passthrough (`handleJsonResponse<T>`) ⇒ NO grade-service edit** (mirrors the PR-2 `topicSlug` precedent). *Lesson: trace to the TYPE the renderer consumes; never assume the server response object reaches it directly.* The dead 1-mark banner was deleted **with the CORRECTED reason**: it is dead by a **DATA invariant** (all 3,087 `marks===1` bank rows are `section:"A"` → objective → clamped) **plus surface gates**, **NOT** by the clamp (which only runs `if (questionIsObjective)`, so a 1-mark *subjective* question would have fired it). **§4b:** `attemptDedupKey` included `ctx.mode` and **★ the key IS the Firestore doc id** ⇒ dedup is **all-time + cross-device** (the 400-entry local ring is only a fast pre-check); a wrong-click then a graded typed answer on the same question minted **TWO permanent attempt docs** and progress counted it twice forever. Dropping `mode` collapses exactly that pair; **the score stays in the key so 0/1 vs 1/1 never collapse**; `mode` still lives in the attempt DOCUMENT. **Owner live-verified all three:** chip gone + annotation kept · 5-mark subjective still shows per-step marks (**the gate did not leak into the subjective path**) · click-wrong-then-grade = **+1, not +2**. **Verified cells deliberately NOT flipped:** the owner verified *this fix* on those screens, not each surface's own live-verify checklist — flipping on someone else's pass would over-claim (same rule as #441's Full Mock). **★ UNBLOCK: `SolutionChecker.tsx` is VACATED** (#445 was the last lane holding it; CI `lane-overlap` PASS) ⇒ **[FU-QR-SOLUTIONCHECKER-WIRE] (QR PR-2) dispatched to a fresh agent** — ⚠ **its line numbers MOVED; re-derive.** **Surfaced a cross-surface bank defect [FU-BANK-SUBJECTIVE-FORMAT-IN-SECTION-A]** (§2a): **117 one-mark rows carry a SUBJECTIVE format yet sit at `section:"A"`**, so the bare `s === 'A'` classifier grades them **binary 0/full** — the mirror of [FU-BANK-SCARCE-BAND-MISBANDING]; owner/CBSE ruling needed. New [FU-STEPMARKCHIP-EXTRACTION] (the five chips are five INLINE re-implementations — inline chosen deliberately so the diff stayed narrow and did not hold the QR/paywall lanes hostage for a behaviour-neutral refactor). **§7 (paywall) remains UN-DISPATCHED**; its §7.7 test parked at `scratchpad/PR2-paywall-7.7-test-DRAFT.mjs`.) _Prior sync `5aaaeec`:_ (**#441 + #443 — QR DESKTOP→MOBILE ANSWER UPLOAD LIVE, owner live-verified on the Full Mock result screen.** A laptop student who solved on paper no longer photographs → WhatsApps/emails themselves → saves → uploads: the desktop shows a QR, the phone scans + sends, the file lands in the SAME answer box and **grades exactly as today** — the grader was never touched (QR = DELIVERY, not grading). **NO COMPLETION CELL MOVES** — Chapter Test / Full Mock / Worksheet were already ✅ Built; this is cross-surface DEPTH on existing surfaces (§2a), exactly like #353/#344/#420. **Full Mock's `Verified` ⬜ deliberately NOT flipped:** the owner verified the *QR* on that screen, not FM's own live-verify checklist — flipping it on someone else's pass would be over-claiming. **ONE wire lit THREE surfaces** (CT in-test, CT result, Full Mock) because `ChapterTestUploadPanel` is shared by `ChapterTestPage:711` **and** `FullMockPage:1172` — *wire the shared component, not each page*; [FU-FULLMOCK-NO-UPLOAD-PANEL] was WITHDRAWN (a directory listing is not a dependency graph). Channel = Firebase Storage blob + a Firestore coordination doc, both server-side via firebase-admin; **no rules change, no deploy step, no new dep/env var** (admin bypasses both rule sets; no client touches either → the deny-alls are correct and protective). Security: a **two-token split** makes write-only literal (`uploadToken` in the QR writes only; `pickupToken` never leaves the desktop, reads once + destroys); 256-bit, sha256-hashed at rest, single-use, delete-on-pickup, never logged; **per-UID caps, never per-IP** (shared school wifi / carrier NAT would throttle a whole school). **#443** also fixed a **live PRE-EXISTING bug: "PDF up to 5 MB" was never spendable on EITHER path** — base64 ×4/3 ⇒ 6.67 MB vs `readJson`'s 5 MB cap, so a 4-5 MB PDF attached **on the desktop, no QR**, passed the picker and died at the grader; measured ceiling **≈3.68 MB**, limits unified in `src/services/uploadLimits.ts`, guarded by a **negative-tested** cap-arithmetic assertion (`test:qr:channel` 46/46, in `test:matrix:all`). **★★ THE CREDENTIALS TRAP:** `verifyIdToken` working proves NOTHING about service-account credentials (it needs only the project id + Google's PUBLIC certs) — the deploy log read `credentials: explicit` **only because the key was already set for the pre-existing `[share]` feature**, not because auth implied it. **CORRECTED:** `SolutionChecker` does NOT reach C&I (its only importers are QP + HPQ + TopicHub; `DesktopCheckImprovePage:1714` is a COMMENT, not an import) ⇒ [FU-QR-SOLUTIONCHECKER-WIRE] (PR-2, blocked until the QP lane vacates that file) + a separate [FU-QR-CI-WIRE]. New owner-infra [FU-QR-STORAGE-LIFECYCLE]; new [FU-GRADER-5MB-COPY].) _Prior sync `fd57db1`:_ (#435 — **[FU-MATHTEXT-COMMAND-CORRUPTION] CLOSED + owner-live-verified: MathText protect-then-promote.** The shared maths renderer no longer mangles bare LaTeX commands — the tutor renders cos²A/sin²A as real maths and every consumer surface is unchanged. Fixed BY CONSTRUCTION (protected-span model), no lookbehind, so AB^2/CO_2/cm^2 stay byte-identical. Zero consumer edits. NEW ★[FU-CI-GATE-VITEST]: four vitest suites exist and none run in CI. _Prior sync:_ `65fdf85` (#432 — **TUTOR STAGE 2 COMPLETE + owner-live-verified (360px): the round-trip.** #428 shipped the durable session + round-trip; #432 fixed the six owner-verified bugs: (1) Practise routes to Quick Practice concept-filtered (NOT the worksheet builder), returns via `practiceInsights`; (2) the holding banner clears on return/re-engage/dismiss — never stuck; (3) ONE intent-driven CTA via the `[[offer:…]]` sentinel (server-stripped), never a standing pair; (4) demonstrations pull a VERIFIED bank question (`selectBankQuestions`, `solutionSteps`-filtered), self-gen fallback; (5) prompt mandates full equation wrapping; (6) C&I leg intact. Fresh engine, honesty guard structural (reads `practiceInsights`/`sessionRecords`, never grades). **Tutor row updated below: Mobile 🟡→✅ + Verified 🟡→✅.** Stage 3 (explanation-panel visuals) = separate dispatch, not started. Live FUs: [FU-MATHTEXT-COMMAND-CORRUPTION], [FU-QUICK-PRACTICE-DURABLE-SURFACE], [FU-RETURN-TICKET-CONTRACT], [FU-PRACTICE-COUNT-PASSTHROUGH], [FU-TUTOR-INCHAT-QUESTION-UPLOAD].) _Prior sync `d3c7be2`:_ (#425 `2864be9` + #426 — TUTOR STAGE 1 chat shell LIVE, owner live-verified; two Stage-2 carry-ins since resolved by #428/#432 (durable session + mobile-viewport fix).) _Prior sync `a8f36ab`:_ (#423 — **FINAL MOBILE-PARITY SWEEP, owner merged + LIVE-VERIFIED at 360px.** The one-product-one-website rule now holds product-wide: no live user-facing route shows the OLD global brand bar at mobile width. `isMobileSelfChromedRoute` + 4 families mirroring `isDesktopShellRoute` (`/practice/worksheets` · `/topic-hub*` · `/highly-probable*` · the practice-runner regex) + a route-level `<MobileSelfChrome>` applying the shared MobileShell avatar header AROUND the gates (premium-upsell/daily-limit states carry the header). 2 files (App.tsx + its test); pages/gates/DesktopShell byte-untouched. **Cells moved: Exam Trends Verified 🟡→✅ · HPQ Mobile 🟡→✅ + Verified 🟡→✅.** Closes the live subset of [FU-MOBILE-OLD-HEADER-STRAGGLERS] (the other 7 routes verified dead/retiring, deliberately not chromed). New non-gating [FU-LEGAL-FOOTER-LINK] + [FU-MOBILE-SHELL-PADDING-STACK].) _Prior sync `cc84ae5`:_ (#420 — **C&I PR-3: the model-solution CACHE — the Check & Improve surface is COMPLETE.** Scheme-first grading: keyless SUBJECTIVE questions grade against a student-agnostic solution from the EXISTING `step_solutions` Postgres cache (hash → read → generate-from-question-ONLY on miss → Gate-2a quality gate at EVERY write path → write-if-pass) fed into the grader's EXISTING scheme slot; sacred `checkSolution.cjs` diff = +95/−4 deps-injected hooks only (owner byte-review "textbook-clean"); Gate 2b admin evict/regenerate behind fail-closed `ADMIN_FIREBASE_UIDS` ([FU-ADMIN-UIDS-DEPLOY-ENV] = set the env); CACHE_VERSION now prefixes ALL hashes. **[FU-CI-SOLUTION-CACHE] CLOSED; [FU-MODEL-ANSWER-QUALITY] structurally addressed.** No COMPLETION cell moves — server-side DEPTH on the already-✅ C&I surface (§2a); the C&I Verified pass now also covers cache-hit speed / garbled-not-persisted / eviction). _Prior sync `daf403a`:_ (#399 docs on #397 `6db7f1d` — **CT BALANCED PYQ+FRESH MIX** [FU-CT-BALANCED-MIX] CLOSED. Sourcing-only: the Chapter Test now draws each section (A–D) through the SHARED `drawBalancedSet` (`utils/balancedMockDraw.ts`, reused verbatim — the FT helper, byte-unchanged, not forked), mirroring FT's pass-1 per-cell pattern, so a CT paper deliberately mixes real PYQs with fresh authored/extracted questions (~50% PYQ target; honest fallback for thin/zero-PYQ topics). Byte-identical: paper shape/marks/grading/scorecard/numbering + the `MIN_TEST_QUESTIONS` honest gate (confirmed intact after the draw); seed minted in-blueprint (FT's recipe, optional `seed?` test seam) so `ChapterTestPage.tsx` stays byte-unchanged. Exactly 2 files; no forbidden files. New `chapterTestBlueprint.test.ts` proves the seeded wire + zero/thin-PYQ fallback (vitest 22/22). No surface COMPLETION cell moves — DEPTH on the already-built CT surface (§2a). **Surfaced a cross-surface bank defect [FU-BANK-UNRESOLVABLE-MCQ-KEYS]** (34 MCQs whose key matches no option → never scorable in CT/FT Section A; §2a) + [FU-FM-BLUEPRINT-TEST-SEED-LUCK]. Owner live-verify on the balanced mix pending. _Prior sync `e33b9d3`:_ (#395 — **C&I PR-1: Check & Improve is a first-class SessionSurface.** Every graded C&I session now writes a durable `surface:"check-improve"` sessionRecord (idempotent on the durable cross-device `CI-{S}-{TOK}-{NN}` code — the device-local `lt:ci-multi-seq` RETIRED, no shadow path; `couldNotRead`-only sessions write NOTHING; `questionIds: []` — an external upload's concept is unknowable, never fabricated) + `topicSource` provenance tagged onto the EXISTING correction flow (`confirmed`/`inferred`/`mixed`; **`bank-matched` RESERVED-not-emitted** until a real bank-match path exists — [FU-CI-TOPICSOURCE-BANK-MATCHED-RESERVED]; never backfilled) + the 5th `<ResultsScorecard>` variant pair (live + stored; **shell zero-line-diff**; four-type lens only — by-topic is per-question-topic-gated; NO board-readiness/solution key) + the "Your checked papers" overlay panel (locked CT ScoreRing/DotStrip; MIX = plain "Mixed topics" chip, never a guessed topic or fabricated count). Detection/correction/override-log/MI byte-intact; grader/worksheetGradeService/App.tsx/DesktopShell/firestore.rules byte-clean; one forced +4 copy-seam ripple in `SurfaceHistory.tsx` (Record union expansion). Closes [FU-CI-SCORECARD-VARIANT] + [FU-CI-DEVICE-LOCAL-SEQUENCE]; new [FU-CI-TOPICSOURCE-BANK-MATCHED-RESERVED] + [FU-CI-PERQUESTION-TOPIC] (arc PR-2) → then [FU-CI-SOLUTION-CACHE] (arc PR-3/4, owner 3-gate sign-off). **PR-B is now unblocked to aggregate check-improve** — the critical-path successor). _Prior sync `25257c0`:_ (#391 — **FT FINALIZE: Full Test LINKED + cross-device upload-later.** Hub "Full Test" card (locked copy, cta "Open Full Test") + DesktopHome per-subject tiles + MI-panel link all navigate PLAINLY to `/full-mock/:grade/:subject` — MockViewGate the ONLY gate; old-engine entries RETIRED (the /exam-simulation card, the circular un-routed /mock-builder "Practice Paper" card, + a third discovered dead link on Home's mistake-strip — all "weak-area" wording dropped, the board paper has no weak-area targeting). Cross-device upload-later CLOSED: `services/fullMockPaperStore.ts` text-only paper snapshot (paper + frozen objective + §8b focus — never the answer image/typed answers) at `sessionRecords/{uid}/fullMockPapers/{code}` under the EXISTING recursive rule → firestore.rules byte-untouched; fetch + re-seed on pending re-open (also cures localStorage eviction); verbatim honest fallback for true misses. Plus [FU-TOPIC-DISPLAY-TITLECASE] (connectives lowercase in the display fallback) + [FU-SCORECARD-STALE-HEADER-COMMENTS] (comment-only). Executable RTL nav proof `DesktopPracticePage.fullTestNav.test.tsx`. Resolves all four FT FUs; new [FU-RETIRE-EXAM-SIMULATION-LINKS] + [FU-VITEST-PREEXISTING-FAILURES]. Owner live-verify on the stable link pending → the FM Verified cell flips on that pass). _Prior sync `99b1d2a`:_ (#388 — bank-expansion Batch 4 our-environment +80, data-enrichment parallel track: assembled bank → **7,342**, our-environment 169→249; both scarce bands honest-stop; owner byte-review added the **two-direction syllabus boundary** (deleted-chapter + Class-11/12 adjacency) as standard, and the scarce floor is now **≥75 distinct**. NEXT: reproduce/heredity. ~22 topics remain). _Prior sync `f6522d0`:_ (#387 — Full Mock) (#387 — **FULL TEST (Full Mock) BUILT + LIVE**: per-subject 3-hour board mock, 38Q/80mk A–E, DUAL-SOURCE union (canonicalQuestionBank + the live predicted banks) through the new shared `drawBalancedSet` (utils/, seeded, honest PYQ/fresh re-weighting), persisted wall-clock timer + whole-paper resume (§8a), §8b focus aggregates (additive optional `focus?`), scorecard = section lens (exact) + CHAPTER lens (derived; `sectionBreakdown` null), FM-{S}-{NN} records + MI via the SHARED grader. Gated by `MockViewGate`; route LIVE but UNLINKED [FU-FM-HUB-ENTRY]; cross-device upload-later honestly limited [FU-FM-CROSS-DEVICE-UPLOAD]; CT can now reuse the helper [FU-CT-BALANCED-MIX]. Resolves [FU-FM-RESOURCE-PREDICTED]). _Prior sync `ce34b3e`:_ (#384 + #385 — **bank-expansion lane IN PROGRESS**, data-enrichment parallel track: Batch 2 real-numbers corrective +12 (exhaustive re-sweep + D/E exhaustion audit proving the ~24-distinct-method ceiling) and Batch 3 life-processes +136 (first SCIENCE batch — extract-max 75 A/B/C, scarce D→53/E→54 clearing the ≥50 distinct floor). Assembled bank → **7,262**. Exhaustive per-source-sweep discipline confirmed working (75 vs 23 = reservoir depth). New FIGURE-PENDING safeguard doctrine. Manifest `docs/bank-expansion-review-queue.md`; surfaces GATED until student QA. NEXT: another Science topic). _Prior sync `3866a94`:_ (#381 — **bank-expansion lane IN PROGRESS** (data-enrichment parallel track, NOT an architecture-gate surface): Batch 1 real-numbers +30 lands the assembled bank at **7,114** under the owner-set **band-scarcity floor** (A/B/C extract-max; scarce E/D/proofs ≥50 genuinely-distinct + honest-stop). Manifest `docs/bank-expansion-review-queue.md`; surfaces that serve these stay GATED until trusted-student QA. Correction for future batches: A/B/C extract-max must EXHAUSTIVELY sweep all sources with a per-source table [FU-BANK-EXPANSION-SOURCE-SWEEP]). _Prior sync `5bd148c`:_ (#380 — **CT concept-lens + bare full-screen**: the CT full scorecard now derives a by-CONCEPT (subtopic) lens between the A–D section lens and the four-type (derive-don't-persist, `sectionBreakdown` null, honest-unknown, ALL resolved concepts sorted by loss), and `isBareFullScreenRoute` makes CT chrome-less full-screen (legacy header + mobile BottomNav suppressed on `/chapter-test`, both widths; `DesktopShell` byte-unchanged — it was the NON-shell navbar); **[FU-CT-CONCEPT-LENS] + [FU-CT-HEADER-UNIFORMITY] CLOSED** — CT is ready to flip live at `MockViewGate` at the owner's discretion. New open [FU-RETIRE-OLD-GLOBAL-HEADER]). _Prior sync `e54ab8c`:_ #374 — **Chapter Test BUILT to the locked spec**: two-phase grading, native canonical sourcing, Universal `<ResultsScorecard>` chapter-test variant live, `CT-{S}-{TOPIC}-{NN}`, behind `MockViewGate`; scorecard is section+four-type today — CONCEPT lens + header-uniformity are the pending fast-follow before the gate flips). _Prior sync `8fb1ad6`:_ post-**notes-fan-out-COMPLETE** (all 26 chapters specced + independently audited; #365/#368/#370/#371/#372) + **NCERT page-cites LIVE** (#375 offset map + owner-hosted PDFs + public-read rule + CORS) + **coordination automation LIVE** (#366: lane-overlap REQUIRED check + state-board ledger + CODEOWNERS + trunk ruleset). [FU-LEDGER-CLICKABLE-CITES] PR #376 (source-ledger `p.N` clickable) in review. _Prior sync `aa7e778`:_ (#357 — the worksheet builder is now **CONTEXT-AWARE**: it reads scope/subject/topic(s) from the URL (single source of truth; extends the `buildDesktopWorksheetPath` idiom), DELETES the `topics[0]` guess, and redirects ONCE to the hub when no valid topic — **App.tsx untouched** (the hub already passed the params; the builder was ignoring them). **Multi-topic MI now aggregates** across all in-scope weak topics (`rankedInScopeWeakTopics` + `allocateMiCounts`: proportional marks-lost split + FLOOR [a chosen topic is never dropped] + CAP [≈50% at N≥3, 60/40 at 2] + availability gate + per-topic level-2 section skew); `allocateCounts`/`MI_BOOST` byte-unchanged; enrichment count + named topics **drawn-gated**. Sticky bar removed (mobile Preview restored); accessible `role="switch"`; 360px reflow; Home Worksheets card → hub. 8 files, App.tsx + all forbidden untouched; CI quality-gate GREEN; 6-dim review 5 clean + 1 honesty finding fixed. **No COMPLETION cell moved** — entry-flow + MI DEPTH on the existing Worksheet surface (§2a), owner live-verified. Closes [FU-WS-ENTRY-CONTEXT]/[FU-WS-MULTITOPIC-MI-AGGREGATE]/[FU-WS-PREVIEW-BUTTONS]/[FU-WS-MI-SWITCH]; [FU-WS-MI-COPY] HALF-landed; new [FU-WS-SCOPE-DERIVE] (Customise tick never derives scope) + **[FU-TOPICKEY-UNIVERSAL] (P0)** — raw-slug topic matching → 4 Science chapters (chemical-reactions-equations/acids-bases-salts/metals-non-metals/reproduction ≈1,180 Qs) return ZERO; Chapter Test + Full Mock carry the same LATENT defect (see §2a)) (#353 — the worksheet builder's Mistake-Intelligence is now **SCOPE-RELATIVE** (weakness resolved WITHIN the chosen scope via the new pure `worksheetMiSelector.ts` — `scopeHotspot` vs `globalHotspot`; the single locked box SPLIT into its true causes so a student WITH MI data sees the real weak topic NAMED + a one-tap remedy, never the false "grade a worksheet first") and **within-topic section enrichment is LIVE** for single-topic scope (section derived from each mistake's `totalMarks` via the CBSE band proxy — honest-unknown for non-band values, never a fabricated section; additive `orderPoolBySectionBoost` in `worksheetModel.ts`, capped at real availability, gated on the drawable pool so the toggle is never a no-op; cross-topic `MI_BOOST` byte-unchanged; NO schema change / no new writes). Desktop `position:sticky` Preview footer + drawer-foot Preview. 6 files, all `components/worksheet/`, zero forbidden; CI quality-gate GREEN + Vercel PASS; 11-agent review → 5 low findings all fixed + SHIP. **No COMPLETION cell moved** — Worksheet MI was already ✅; this is scope-relative DEPTH on an existing surface (§2a), owner live-verified. Closes [FU-MI-SCOPE-RELATIVE] + [FU-MI-ENRICH-WITHIN-TOPIC] + [FU-BUILDER-PREVIEW-AFFORDANCE]; new FUs [FU-WS-ENTRY-CONTEXT], [FU-WS-MULTITOPIC-MI-AGGREGATE], [FU-WS-PREVIEW-BUTTONS], [FU-WS-MI-SWITCH], [FU-WS-MI-COPY], [FU-MOBILE-VERIFY-GAP]) (#352 — objective **answer keys** repaired: the bank's objective rows are now **DETERMINISTICALLY gradable except 13 rows** pending a real-paper lookup (`docs/objective-answer-key-review-queue.md`). 89 defects re-derived via an AST scanner using the grader's OWN `normaliseOption`/`resolveOptionIndex`/`isObjectiveType` — 76 fixed (61 corrupt MCQ keys set to the exact correct EXISTING option + 15 Assertion-Reason rows given the 4 standard CBSE `options[]`), 13 honestly manifested (corrupted/duplicated options + figure-dependent → grader defers to model). `correctOption` never introduced — the key stays `q.answer`; grader `server/routes/*` byte-untouched; 43 bank files + 1 manifest; only `q.answer` + AR `options[]` changed. **No COMPLETION cell moved** — a bank data-correctness fix completing #348's guarantee. [FU-BANK-CORRUPT-KEYS] CLOSED except the 13; new FUs [FU-BANK-KEY-REVIEW-QUEUE], [FU-SECTION-A-VSA-HALFMARK] (99 Section-A written-answer rows all `marks:1` → 0/1, no live hole), [FU-BANK-GARBLED-DISPLAY-TEXT]) (#349 — the worksheet BUILD view redesigned to the locked "A · Smart default": a smart-default hero (`{mode} · {topic}` + real exact chip line) → primary **Preview worksheet →**; ALL prior controls preserved behind **Customise** (progressive disclosure, nothing removed); MI as ONE honest toggle; a new **Preview step** (real section bar/counts/marks, computed enrichment callout, 3 real samples, honest bank-shortfall) — one `candidate` set feeds hero→preview→generate so the shown count IS the generated count. **History moved OFF the page body to a header-control OVERLAY** (`WorksheetHistoryPanel` reuses SurfaceHistory rows + read-only `<ResultsScorecard>` re-open; `embedded`/`pendingOnly` props only) — the bottom in-page history section is GONE. **Pending uploads surface via `WorksheetPendingBanner`** (1 → `Upload now` deep-links + attaches to the EXISTING record, #338 idempotency, no dup; ≥2 → panel filtered to pending). PDF filenames now carry the unique code. The generated "worksheet is ready" view / `WorksheetGradePanel` / Practice hub / Topic Hub were **NOT touched**. **No COMPLETION cell moved** — Worksheet was already ✅ Built/Redesigned; this is discovered-scope DEPTH on an existing surface (like #344), logged §2a. Closes 2 of the 3 owner-found worksheet bugs post-#344 (PDF filename + history placement; grader MCQ = #348). New follow-ups: [FU-MI-SCOPE-RELATIVE], [FU-MI-ENRICH-WITHIN-TOPIC], [FU-BUILDER-PREVIEW-AFFORDANCE]) (#348 — the grader now enforces the **OBJECTIVE-scoring invariant** uniformly: an MCQ / Assertion-Reason / Section-A question scores **0 or FULL — never fractional, never step-distributed**; working is analysed ONLY to classify the mistake type. One shared `server/routes/objectiveScoring.cjs` (+ parity-pinned client twin) is called by BOTH grader functions → byte-aligned. **TWO paths, and they do NOT carry the same guarantee — be explicit:** **(a) bank-sourced** grading (the Worksheet surface, and bank-sourced Check & Improve, which forward `q.answer` = the option text + `q.options`) is **DETERMINISTIC** — a normalised key compare that OVERRIDES the model; **(b) keyless C&I uploads** (a student's own question, no bank key) are **MODEL-CLASSIFIED-then-CLAMPED** — a detect-step `objective` flag routes to the model's BINARY verdict clamped to 0/full, gated by a **≤1-mark safety rail** so a multi-mark subjective is never clamped on a model guess. Corrupt bank keys / no-`options` AR rows also fall to (b) [FU-BANK-CORRUPT-KEYS]. **No COMPLETION cell moved** — Check & Improve / Quick Practice / Worksheet were already ✅; this is a grader-correctness fix across them, owner live-verified on both paths. `objectiveScoring.cjs` is the single source of truth Chapter Test / Full Mock will consume when their MCQs move server-side. New follow-ups: [FU-OBJECTIVE-COST-SKIP], [FU-BANK-CORRUPT-KEYS], [FU-CI-SCORECARD-VARIANT] (C&I writes no session record / isn't a `SessionSurface` — an OPEN design question, not yet decided-necessary, so C&I stays Locked)) (#344 Progress-Journey ARC · PR-3 — the **per-surface Worksheet HISTORY** section (`components/results/SurfaceHistory.tsx`) on the WorksheetGenerator BUILD view: a "Your worksheets" list (code/title/date/score-chip-or-awaiting-pill/four-type dot-strip + honest empty) with an honest-or-silent `getSubjectProgress` vs-last-time chip, each row re-opening its STORED record as a READ-ONLY `<ResultsScorecard>` (no `perQuestionRef` reconstruction). **CONSUMES the store read-only** (no mutation). The **Worksheet surface now carries its history section**; the arc READ-LAYER (histories reading `sessionRecords` via `progressStore`) is proven on the one LIVE graded surface — CT/FM history are deferred `SURFACE_COPY` seams pending those rebuilds. No COMPLETION cell flips (Worksheet was already ✅ Built/Redesigned; this is discovered-scope depth, logged §2a). PR-2 files edited additively (no live-scorecard regression)) (#341 Progress-Journey ARC · PR-2 — the **Universal `<ResultsScorecard>`** extracted from `WorksheetScorecard`: one shared results SHELL + a typed 4-surface variant interface (`components/results/`). **Worksheet + Quick Practice variants LIVE**; Chapter Test + Full Mock = `deferred:true` config seams pending those surfaces' rebuilds. Presentational — writes nothing (§1a: Quick Practice writes no session record; worksheet write stays in `gradeWorksheetAndRecord`). **No COMPLETION cell moved** — both live surfaces were already ✅ and the worksheet scorecard is byte-identical (the non-regression gate); this consolidates shared chrome the later arc surfaces (histories/Me/CT/FM) will reuse) (#338 Progress-Journey ARC · PR-1 — the session-record **DATA LAYER**: `sessionRecords/{uid}/records/{code}` store + `progressStore` aggregation reader + durable cross-device `#NN` + `perQuestionRef`; the connectivity spine the scorecard/histories/Me/Home arc reads — **no surface COMPLETION cell moved** (data plumbing; the surfaces that read it are later arc PRs); new Firestore collection → rule deployed `dc73360`) (#330 Light extraction — CONTENT-ONLY: question-bank supply enriched 326→767 with bound figures; **no surface cells moved**) (post-#297 Z3 figure-binding — Quick Practice now renders bound source figures as `<img>` for Z3 case-based questions). **Maintainer ritual:** see §3 — it is updated in the SAME post-PR handoff the agent already does, reconciled by the cofounder each session, and the Verified column flipped by the owner.

This is the **glanceable "are we there yet" view** that the per-PR CURRENT_STATE/ROADMAP can't give. CURRENT_STATE answers "what did the last PR do"; THIS answers "how complete is each surface, and what's left to soft launch."

---
## 1 · THE NORTH STAR (definition of soft-launch-ready)
Soft launch = **every CORE student surface is Built + Redesigned (to the new grammar) + responsive on Desktop AND Mobile + MI-connected (where applicable) + owner Live-verified.**
Goal ORDER (owner-set): **(1)** finish & converge the surfaces + make everything responsive on both widths + wire MI through-and-through (the *architecture & plumbing*) → **(2)** then enrich data gradually (extraction, notes authoring). Data enrichment is a PARALLEL track and is NOT part of the architecture gate — a surface can be "done" structurally with a thin-but-honest bank.

**Legend:** ✅ done · 🟡 partial / in progress · ⬜ not started · ⚠️ done-but-owner-live-verify-pending · — not applicable
**Mobile column rule:** ✅ only if the surface renders the CURRENT design on mobile (one responsive component or verified mobile build). 🟡 if it still routes to an OLD/dead mobile surface — that drift is the known launch risk and must reach ✅.

**⚠️ THE SCOPE-IS-NOT-FIXED PRINCIPLE (read before trusting any row).** A surface's definition-of-done is NOT known in full up front. Building a surface *discovers* necessary pieces — the worksheet generator revealed the scorecard, the nomenclature, the durable record, the parent/teacher foundation; none was in the original plan, all proved necessary. This is scope *discovery*, not scope creep. So every row carries a **Scope** status, and the completion cells (✅/🟡) are read **against the surface's CURRENTLY-KNOWN scope** — which can grow.
- **Scope = `Settling`** — still discovering necessary detailing; the known scope is probably not the whole scope. Do NOT read a row of ✅s as "finished" while Scope is Settling.
- **Scope = `Locked`** — the shape has stabilized; nothing obvious remains; ✅s can be trusted as truly done. A `Locked` surface that later sprouts a new necessary piece is a useful signal (the lock was premature) — reopen it to `Settling`, log the discovery (§2a + the repo's DECISION_LOG), and usually spawn a NEW PR rather than swell an open one.

## 2 · THE MATRIX
Cells are read against each surface's CURRENTLY-KNOWN scope (see the Scope column + §4 discovered-scope log).
| Surface | Scope | Built | Redesigned | Desktop | Mobile | MI | Verified | Next action |
|---|---|---|---|---|---|---|---|---|
| **Check & Improve** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **#476 (trunk `cca0a5d`, owner byte-verified) — HOSTED AS AN IN-TUTOR OVERLAY: the page gained an additive, `overlay`-gated host prop (the tutor opens the real page in an in-tree panel); a direct `/check-improve` visit is BYTE-IDENTICAL (overlay gate 24/24, convergence 92/92, grader/`SessionRecord`/`ResultsScorecard` zero-diff). No completion cell regresses. Prior: #472 (trunk `0649e20`, owner byte-verified) — QUESTION-SIDE PARITY COMPLETE: the question uploader now matches the answer side — `<EquationInput>` (math palette, replacing the plain input), a `<QrAnswerHandoff>` in a NEW `"question"` mode, mobile camera/files, and paste; both boxes auto-grow (default OFF, SolutionChecker byte-identical). The `"question"` mode threaded through SIX sites incl. the server allow-list `qrUploadChannel.cjs` — a 6th the frozen five-site map missed. Gate 92/92, qr channel 47/47. NO OTHER surface moved this PR. Prior: **#466–#470 (the convergence arc, trunk `2c59dd2`, owner LIVE-VERIFIED at 360/768/820/1024/1440) — C&I is now ONE fluid responsive component at every width; the mobile twin `pages/app/CheckImprove.tsx` is DELETED.** The route ternary on `isDesktop` is gone; layout is container-relative [`CARD_BASIS`/`HEADER_TITLE_BASIS`, flex-wrap], the 13 `matchMedia` window-media sites removed [F13], so the surface survives an 820px overlay panel — the prerequisite for hosting C&I inside the tutor. Header/lede/How-it-works reworked [#470]; the CI acceptance gate that had silently never run now runs its MI moat check on every PR [#469]. **Restructure + §2a DEPTH; no completion cell regresses.** Prior: **#416 (C&I PR-2) — the FINAL C&I frontend PR MERGED (`a1eaebc`); the surface is COMPLETE desktop+mobile.** Per-question topic via route A2 (client re-runs the EXISTING `/detect-question` — sacred grader untouched) → by-topic scorecard lens + counted `N topics` chip (`topicCount` additive-optional, DISPLAY-ONLY; mixed still feeds no single-topic progress); PDF solution upload on both surfaces; **mobile parity** composing the shared services (`ensureCheckImproveSessionCode` retiring the device-local collision counter, `persistCheckImproveSession`, `ResultsScorecard`, `CheckImproveHistoryPanel`) — #437 stub deleted, no forked grader; `DesktopCheckImprovePage` diff ADDITIVE-only. **[FU-CI-PERQUESTION-TOPIC] + [FU-MOBILE-CI-PARITY] CLOSED.** **#420 (C&I PR-3, `cc84ae5`) closed the arc: [FU-CI-SOLUTION-CACHE] DONE** — scheme-first cached grading (Gate-2a quality gate on every write, Gate-2b `ADMIN_FIREBASE_UIDS` eviction, student-agnostic by construction); grader hooks-only diff, byte-review "textbook-clean". **NOTHING remains on C&I.** Owner live-verify pending on the live path (per-Q topic + chip; PDF-solution + can't-read fallback; 360px; cache-hit speed + garbled-not-persisted + eviction + 503-without-env; [FU-ADMIN-UIDS-DEPLOY-ENV] deploy step). Prior: **#395** first-class `SessionSurface` (durable record + `topicSource` + 5th scorecard variant + history overlay; [FU-CI-SCORECARD-VARIANT] + [FU-CI-DEVICE-LOCAL-SEQUENCE] CLOSED). `bank-matched` topicSource RESERVED-not-emitted. **Equation infra (#429/#431):** the C&I "type" tab AND the shared `SolutionChecker` now use `<EquationInput>` (readable math palette — x^2/sqrt{}/frac{a}{b}/a_1, never raw `\(…\)` — + live KaTeX preview); the 4 graded echo fields render via `<EquationRender>` (= MathText re-export). `\(…\)`/`\[…\]` + readable shorthand is the app's ONE canonical math grammar; grader untouched, harness-proven. Print docs already rendered via MathText; since SolutionChecker is shared, Quick Practice / HPQ / Topic Hub inherit the type-answer widget. |
| **Quick Practice** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **#509 (trunk `41277c1`, owner LIVE-VERIFIED) - "BUILD A FRESH SET" IS ACTUALLY FRESH: the scorecard CTA returned the SAME questions because neither selection input moved - the rotation seed cannot advance in-session (`sessionStartedAt` is mount-once) and the seen-set was never POPULATED (its loader has no `regenerationKey` dep). Fixed additively in `PracticePage` via a `freshSetNonce` on `rotationOffset` (+0 on every existing path) + `buildFreshSet()` carrying the just-displayed ids into `seenQuestionIds`; scarcity now rotates instead of repeating. [FU-PRACTICE-FRESH-SET-NOT-FRESH] resolved; [FU-PRACTICE-CONTROLS-REFRESH-STALE] logged (the "Refresh set" button still carries the same staleness - owner ruled it a separate fast-follow with its own trace + test).** **#501 (trunk `7979a89`, owner LIVE-VERIFIED) - SCORECARD DENOMINATOR FIXED: the "of N" now counts the DISPLAYED set (`filteredQuestions.length`), not the over-fetched pool - a 5-MCQ set read "5 of 75", now "5 of 5". Feed-only; forbidden `ResultsScorecard`/`scorecardVariants` untouched. [FU-QP-SCORECARD-ATTEMPTS-WIPED] resolved; [FU-QP-WRITTEN-BINARY-CHECK] logged.** **#493 + #495 (trunk `273cfe8`, owner LIVE-VERIFIED) — NOW ALSO HOSTED AS AN IN-TUTOR OVERLAY (the C&I twin).** `PracticePage` gained an additive, `overlay`-gated host prop: the tutor opens the REAL page in an in-tree panel seeded with the round-trip URL (`UNSAFE_RouteContext` reset + `<Routes location>` — NO nested Router, the #490 break), with navigation contained to `onClose` so nothing tears the student out of the thread; #495 named the return (scorecard `returnTicket` + close-bar label). A direct/hub `/practice/:grade/:subject` visit is **BYTE-IDENTICAL** (every hunk overlay-gated; the scorecard ticket passed only in overlay mode). Engine/fetch-filter/persist/grader zero-diff. Prior: **#488 (trunk `9edb939`, owner LIVE-VERIFIED both Maths & Science) — MULTI-TOPIC PRESETS LIVE (shape 3c).** A `≥2 topics` hub selection no longer collapses to `topic=<first>`: the QP nav builder emits `topics=a,b,c` [mirrors HPQ], `PracticePage` reads it into a resolved multi-topic list, and the fetch fans out ONE unchanged `buildPracticeQuestionsWithAiTopup` per topic → merged, POOLED-AND-SHUFFLED, ~50% competency floor HARD [`COMPETENCY_FLOOR=0.5`, wins every conflict; topic split SOFT — proportional-to-availability, ≥2 floor, shortfall→richer, never fabricated, via the swappable `topicShare()` (v1=availability)]. Composition core = NEW pure module `multiTopicPractice.ts` [no React/engine/IO]. **Single-topic BYTE-IDENTICAL** [ternary-wrapped, gated `≥2 topics`; only fetch-conditional change is `if(committedMarks==="all")`→`else if`, zero body removals]; **ZERO engine-service edits** [reuses `buildPracticeQuestionsWithAiTopup`/`generatePracticeSet`/`getLikelyQuestionsForConcept`/`selectInRangeFromPool` per-topic]; **`sessionRecords.ts` byte-identical** [a forbidden-file touch was caught via the three-dot-guard false-pass-on-uncommitted, reverted; `topicKeys` moved to the non-forbidden QP service via a post-build override]. Pure 18/18 + router-mount nav 4/4 LOCAL-only (`[FU-CI-GATE-VITEST]`). No completion cell regresses — additive multi-topic branch. Owner-ratified design calls: competency-HARD/topic-SOFT with per-topic spreading; section proportions NOT re-enforced post-merge (`[FU-QP-MULTITOPIC-SECTION-SHARES]`). Un-parks `[FU-PRACTICEHUB-MULTITOPIC-CONTEXT-DROPPED]`; logs `[FU-QP-MULTITOPIC-EXAM-WEIGHT]`. Prior: **#483 → #486 (trunk `889ab6d`, all four owner LIVE-VERIFIED) — THE #481 QP A1 ENTRY IS REACHABLE + NAVIGABLE.** The preset entry (four cards + Customise + optional timer + mobile carousel) is now reachable from the hub [#483 — entry gate re-keyed on `source`: `source=practice`→presets, `source=tutor`/`targeted=1`→auto-build; the fix was the INVERSE of the spec's literal `source==="tutor"` rule, which would have regressed ~21 topic-bearing entrypoints], and escapable back to the chooser both by browser-back [#485 — a real `built=1` search-param history entry; #484's state-only same-URL navigate was a replace/no-op (RR #5362) that shipped broken through all gates + CI + 14/14 (the test never mounted a router), caught by owner live-verify] and the breadcrumb "Back" CTA [#486 — `isBuilt`-aware, label "Back to quick practice"]. The rotation/`seenQuestionIds` engine, `QuickPracticePresets.tsx`, `persistQuickPracticeSession`, grader, MI, the filter wiring, the timer and the hub (`DesktopPracticePage`) are BYTE-IDENTICAL; tutor/targeted auto-build byte-identical. Router-mounted `createMemoryRouter` tests (17/17) but LOCAL-only (`[FU-CI-GATE-VITEST]` — CI doesn't run vitest). No completion cell regresses — restructure of the entry gate only. Prior: none — mature (finish-session scorecard, exact mark-band). |
| **Practice Hub** | Locked | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **#492 → #494 → #496 (trunk `6d991c0`, owner LIVE-VERIFIED) — REBUILT TO THE LOCKED v6 DESIGN, ROUTING 100% FROZEN.** `/practice-hub` is now a two-step "pick what, then pick how" flow: a scope card (subject · stream · scope, topic selection as an INLINE DROPDOWN for BOTH scopes — single-select radio / multi-select checklist + removable pills) feeding four accent-coloured mode cards (Quick / Worksheet / Predicted-HPQ / Full Test), with a **navy Mistake-Intelligence rail** and a NEW **desktop-only trend sparkline** reading the SAME `getMistakeLogs` history (null — no card — below two days of data; never a fabricated line). ONE responsive component: desktop 2×2 grid, mobile a full-width snap carousel with page dots. **The dropdown is a new INPUT for the EXISTING state** (`topicSlug` / `selectedTopicSlugs`) — which is why every URL could stay identical. **★ ROUTING PROOF:** one capture harness run against trunk AND the redesign, then diffed — **25 URLs (5 scope scenarios × 5 CTA families), diff EMPTY**; pinned in `routingParity.test.tsx`. 22 inbound callers, the route mount and the `/mock-builder` redirect untouched. **★ One owner-approved relaxation:** the timer toggle adds `timed=1` to the SAME scoped builder rather than reusing trunk's `timedDrillPath`, which dropped multi-topic + focus — byte-identical with the timer OFF, scope-preserving when ON. Cut from the UI (routes kept, render removed): blueprint preview, predicted-questions tabs, More-options accordion, quick links, topic-reference panel, and ALL developer language. #494 removed a whole-card `opacity: 0.65` that dimmed every descendant; #496 added accent-tinted resting borders + the **mutation-verified aliveness guard**; #498 deletes the dead `MockBuilder.tsx` and the stale header comment. **⚠ OPEN:** `[FU-HUB-DROPDOWN-ZINDEX]` (avatar menu occluded — fix known, blocked on a FORBIDDEN-list decision) and `[FU-QP-SCORECARD-ATTEMPTS-WIPED]` (QP scorecard "0 of N" — diagnosed, mechanism reproduced, trigger open). Neither regresses a completion cell. |
| **Exam Trends** | Locked | ✅ | ✅ | ✅ | ✅ | — | ✅ | **#416 (C&I PR-2 item E) brought `/exam-trends` under the one-header treatment** ([FU-MOBILE-OLD-HEADER-TRENDS-PRACTICE] CLOSED); **Verified 🟡→✅ — the #423 mobile-parity sweep owner live-verify (360px) confirmed the one-header treatment on the live link.** **#521 - design uplift (presentation-only): rows→cards on the shipped MODE_ACCENT band palette, no grey band, `⋯` popover anchored to its own button, `Open`→`Learn`. Owner-signed BAND_BY_SLUG byte-frozen (owner re-verified: 70 lines / 2,359 bytes / sha `f3b72f1ce8e3549d1d507bcd`). Owner live-verified. No cell moved - the surface was already ✅ across the board.** |
| **HPQ / Predicted** | Locked | ✅ | ✅ | ✅ | ✅ | — | ✅ | **#423 (final mobile-parity sweep) brought `/highly-probable`(+`/:grade/:subject`) under the one-header treatment** — route-level `<MobileSelfChrome>` applies the shared MobileShell avatar header at mobile width, wrapped AROUND `RequirePremium` so the premium-upsell state carries the header too; desktop chrome unchanged; BottomNav preserved. **Mobile 🟡→✅ + Verified 🟡→✅ (owner live-verified at 360px).** · **#505 removed the HPQ "Mock basket" sub-feature (state/panel/"Add to mock" buttons - defunct, fed only the deleted mock-builder); the HPQ surface itself is unchanged.** **WAVE 5D (#608): the evidence-base figure corrected.** HPQ said `drawn from 4 years of papers` while Home said ten; it now reads the new authoritative constant `src/config/evidenceBase.ts`. The brief's three named drift sites were **all wrong**: Welcome's `last 5` was already fixed and pinned, and there is no `3-5` anywhere in `src/config/`. The real drifts were HPQ's `4 years` and Intent's `9 years` - and `pages/app/Intent.tsx` turned out to be route-registered but **unreachable** (`/pricing` 1 inbound nav, `/intent` 0). |
| **Topic Hub** | Settling | ✅ | ✅ | ✅ | ✅ | — | ✅ | **#512 (trunk `e19b2d1`, owner LIVE-VERIFIED) — THE OLD "TEACH ME" DRAWER IS GONE FROM THE CONCEPT ROWS.** Each row now carries exactly one tutor entry — **"Stuck? Ask" → `/tutor`** with the concept pre-loaded — plus "Practise". Until #512 the row rendered an **unconditional** "Teach me" button beside it (opening the old `ConceptTeachDrawer` → `TeachFlow` → `/api/mentor concept_teach`), so students were offered **two** competing tutors; the new `/tutor` supersedes it. Four surgical hunks in `ConceptSpine.tsx` (import · `teachConcept` state · button · mount) — **every new-tutor entry byte-identical**, plus removal of the dead `.lt-spine__btn--teach` CSS and doc-comments still claiming "Teach me stays LIVE as the fallback". The replacement test guard asserts the **absent** case (gone as text, `button` AND `link`) *together with* the **positive** case (every row still has its `/tutor` link) and is **mutation-tested** — re-injecting the button turns it RED. **No completion cell changes; the surface is otherwise untouched.** ⚠ `pages/TopicHub.tsx` (the dead, unrouted premium lesson flow) is **still on disk** — its deletion is forced-but-deferred to **PR-2** because it imports `ConceptTeachDrawer`. _Prior:_ PR-F content (Notes + Examiner's tips) → PR-G delete dead old surfaces |
| **Worksheet** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **BUILDER COMPLETE** (#360): context-aware entry (#357) · **derived scope** (#360: selectedTopics[]+allTopics single source of truth, unified topic picker, honest label) · scope-relative MI with within-topic section skew (#353/#357) · MI 2c copy done · history overlay · pending banner · code-bearing PDF filenames · 360px verified. All builder FUs closed, owner live-verified. **Remaining is NOT a builder defect:** the cross-surface **[FU-TOPICKEY-UNIVERSAL] (P0)** raw-slug topic match still returns zero for 4 Science chapters (≈1,180 Qs) here + latent in Chapter Test/Full Mock — dispatched separately (resolve-everywhere read+write + data migration + CI guard, NOT piecemeal). |
| **Chapter Test** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **BUILT to the locked spec (#374, `e54ab8c`), owner live-verified.** Two-phase grading (Section A objective 0-or-full on submit, PR-348; B–D subjective via the shared worksheet upload path, grader byte-unchanged); Universal `<ResultsScorecard>` chapter-test variant **flipped live** from `deferred:true` (config, not re-architecture); native canonical sourcing (D1, no adapter); `sessionRecords` surface `"chapter-test"` + `CT-{S}-{TOPIC}-{NN}`/#NN; navigator (4 states) / timer / topic-scoped history / pre-submit confirm / downloads. **Behind `MockViewGate` (owner flips at launch).** **#380 shipped the two pre-flip fast-follows:** the scorecard is now **section + concept + four-type** ([FU-CT-CONCEPT-LENS] — by-subtopic marks-lost lens, derived at render / honest-unknown / `sectionBreakdown` null, ALL resolved concepts sorted by loss), and the test surface is **chrome-less full-screen at both widths** ([FU-CT-HEADER-UNIFORMITY] — `isBareFullScreenRoute` suppresses the legacy navbar + mobile BottomNav on `/chapter-test`; `DesktopShell` byte-unchanged, it was the NON-shell navbar). **#397 wired the balanced PYQ+fresh SOURCING ([FU-CT-BALANCED-MIX] CLOSED):** each section (A–D) now draws through the SHARED `drawBalancedSet` (the FT helper, reused verbatim), so a CT paper deliberately mixes real PYQs with fresh authored/extracted questions (~50% PYQ, honest fallback for thin/zero-PYQ topics). Sourcing-only — paper shape/marks/grading/scorecard/numbering + `MIN_TEST_QUESTIONS` gate byte-identical; seed in-blueprint so `ChapterTestPage.tsx` untouched. **CT is ready to flip live at `MockViewGate` at the owner's discretion** (owner live-verify on the visible mix pending). Scope stays Settling until the gate flips; new open [FU-RETIRE-OLD-GLOBAL-HEADER] (product-wide legacy-header retirement — deliberate later) + the cross-surface [FU-BANK-UNRESOLVABLE-MCQ-KEYS] (34 unscorable Section-A MCQ keys, bank lane — see §2a). |
| **Full Mock** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ⬜ | **BUILT to the locked spec (#387, `f6522d0`), owner byte-reviewed.** Reads the DUAL-SOURCE union (canonical + predicted) via `drawBalancedSet`; gated by `MockViewGate`. Two-phase grading (A objective 0-or-full at submit; B–E via the shared upload grader, byte-unchanged); Universal `<ResultsScorecard>` full-mock variant flipped live from `deferred:true` — section lens (exact) + CHAPTER lens (derived, `sectionBreakdown` null) + honest delta + §8b focus line; NO board-readiness. §8a persisted wall-clock + whole-paper resume; §8b focus aggregates. `FM-{S}-{NN}` records + perQuestion + mistakeLog. ONE responsive component (360px in the mockup grammar). **#391 FINALIZED the surface (2026-07-13):** hub "Full Test" card + Home tiles + MI link LIVE (plain nav, MockViewGate the ONLY gate; every old-engine entry retired) → **[FU-FM-HUB-ENTRY] CLOSED**; cross-device upload-later CLOSED via the text-only `fullMockPaperStore` snapshot (rules byte-untouched) → **[FU-FM-CROSS-DEVICE-UPLOAD] CLOSED**; executable RTL nav proof in-repo. **Verified = owner live-verify on the STABLE production link pending** (checklist §7, `report-ftfinalize-build-2026-07-13.md`) — the cell flips on that pass. [FU-CT-BALANCED-MIX] reuse follow-up remains (CT lane). |
| **Me / Progress** | Settling | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **arc PR-4 SHIPPED (#408, `25c3cd7`) + PR-B-v2 ENGINE FIXES SHIPPED (#412, `1228c95`) — owner LIVE-VERIFIED on the stable link → Verified ⬜→✅. Launch-domino #3 closed: the arc shows REAL data across all four surfaces.** arc PR-4: `MobileMePage` retires the legacy Streak/XP hero; shared responsive `ProgressWindowArc` renders every rung honest-or-silent on both widths; careless carried; BottomNav preserved; trial badge dropped. **PR-B-v2 (#412) fixed the engine beneath it:** [FU-PROG-TOPIC-KEY-MISMATCH] CLOSED (resolveCanonicalSlug both sides — 5/26 topics could never key-match; legacy label attempts re-bucket), [FU-PROG-DATA-COMPLETENESS] CLOSED (unified graded stream: attempts ∪ record payload marks, deterministic ws:/ct:/fm: id dedup — CT/FM objective Section-A now counts; C&I dual write counts once by construction; pre-#403 record-only history healed), [FU-PROG-WINDOW-MODEL] CLOSED (activity-median split — wider ⊇ narrower; spanDays + isShortSpan → the honest amber short-term label on Me arc + Topic Hub), + the Topic Hub running-accuracy sparkline via cross-device `getTopicTrendFromCloud` (real scores from 2 points). Live-verify evidence: Polynomials hub 33.9%→46.9% + sparkline + honest label; Trigonometry honestly empty. **Scope stays Settling:** Home nudge PR-5 + the deferred presentation pass **[FU-PROGRESS-PRESENTATION-REDESIGN]** (fold per-topic trend into the topic HERO card; graphical Me with subject toggle + topic dropdown — owner-recorded, LATER PR, presentation-only, NOT a defect) + [FU-PROG-PRE403-QP-BACKFILL] (deferred). |
| **Tutor / Learn** | Settling | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ | **#516 (trunk `a86feda`, owner byte-reviewed the full deletion set) - THE OLD TUTOR IS NOW GONE FROM THE REPO, NOT JUST FROM THE PRODUCT.** PR-2 deleted the whole dead cluster (`ConceptTeachDrawer`, `TeachFlow`, `TutorDrawerV2`, `MentorPanel`, `TutorMessageRenderer`, `tutorStructuredExtract`, `pages/TopicHub.tsx`), the unreachable `MentorSolveDrawer` + `mentorDrawerLogic` and their PracticePage wiring, the **`/api/mentor` endpoint** with its 13 dedicated smoke/acceptance suites, and the persona/test-bot cluster - **62 files, +34/-15,239**. **NO cell moves: no student-visible surface changed** (that happened at #512); this is the dead-code half. `[FU-TUTOR-LEGACY-RETIRE]` **CLOSED end-to-end**. ★★ **CORRECTION to the post-#512 entry below, which claimed `/api/mentor` and `MentorSolveDrawer` were LIVE and must survive the deletion pass - they were NOT.** The drawer was imported, mounted and state-gated, but the prop that would set that state landed in an unused `_onOpenMentorBoard` binding three levels down, and its `?journeyMentor=` auto-open had no producer anywhere in the product. **An import proves a file compiles; a mount proves it renders; only a TRIGGER proves a student can reach it.** ★★ **Two briefed deletions were REVERSED after tracing:** `types/mentor.ts` is a shared TYPE module feeding `aiClient` (33 importers) and the live grading stack - **KEPT**, misleading filename notwithstanding; and `server/routes/mentor.cjs` re-exported `ensureDiagramFields` + `buildMoreLikeThisUserPrompt` into **live** consumers (`/api/more-like-this` is live via `practiceQuestionBuilder` and HPQ), so `index.cjs` now requires them from their real homes in `server/prompts/`. `MI` stays 🟡 (independent Stage-3 gap). **`topicHubMastery` UNTOUCHED** - owner still holding; `[FU-MASTERY-WRITE-ORPHAN]` is now definite but harmless. Prior: **#512 (trunk `e19b2d1`, owner LIVE-VERIFIED) — ★★ THE OLD TUTOR IS RETIRED FROM THE LIVE PRODUCT; `Redesigned` 🟡→✅.** The 🟡 below was held *explicitly* because `ConceptTeachDrawer` was still live on Topic Hub — an **unconditional** "Teach me" button on every concept row, beside the new "Stuck? Ask". #512 removed it, so the new `/tutor` is now the **sole** concept-level tutor entry and the surface a student meets is genuinely the redesigned one. **A product removal, not a cleanup.** `MI` stays 🟡 — an independent Stage-3 gap, untouched here. **The old-stack FILES are still on disk** (`ConceptTeachDrawer`, `TeachFlow`, `TutorDrawerV2`, `MentorPanel`, `TutorMessageRenderer`, `tutorStructuredExtract`, `pages/TopicHub.tsx`), now imported **only by each other** — zero live importers, tsc-clean, no ops script broken yet. **Deleting them + sweeping the ~27 coupled ops scripts is PR-2 and has NOT started**, so `[FU-TUTOR-LEGACY-RETIRE]` is **HALF resolved**. **KEPT because they are live-shared: `/api/mentor` + `types/mentor.ts` + `MentorSolveDrawer` (LIVE in `PracticePage`)** — the old/new boundary is the *endpoint* (`/api/mentor` shared, `/api/tutor` new), so only the `mode:"concept_teach"` client emitters died. `topicHubMastery` **UNTOUCHED** (owner holding); the old tutor's mastery *write* is now unreachable ⇒ `[FU-MASTERY-WRITE-ORPHAN]`, informational only — readers already tolerate empty. Prior: **#493 + #495 (trunk `273cfe8`, owner LIVE-VERIFIED) — NOW ALSO HOSTS QUICK PRACTICE AS AN IN-TUTOR OVERLAY (the C&I overlay's twin, completing the pair).** "Practise this" opens the real `PracticePage` over the dimmed tutor — scoped to the microconcept — instead of navigating away; the graded set is read back on close via the shipped `composePracticeRecordReturnOpener` storage round-trip (NOT rebuilt), and #495 named the return in both the scorecard and the close-bar. The practice navigate/poll leg is retired (`routeToPractice`/`routeOut` gone). Prior: **#476 (trunk `cca0a5d`, owner byte-verified) — NOW HOSTS CHECK & IMPROVE AS AN IN-TUTOR OVERLAY: "Get my attempt marked" opens the real C&I over the dimmed light tutor (right-slide desktop/tablet, full-screen mobile sheet); the graded record is handed back via the existing `composeReturnOpener` (poll-free, D-TUT-8 — the tutor never grades), and the check-improve navigate/poll/waiting-banner leg is RETIRED (the practice leg still routes out + keeps count-5/banner, next). `tutorRoundTrip.ts`/`composeReturnOpener` byte-identical. NEXT = the QP overlay (the twin). Prior: ★★ #457 + #459 (trunk `27e6ec2`) — THE NCERT PAGE ARC: dormant → live → WINNABLE; owner byte-reviewed ×2 + LIVE-VERIFIED ×3 (maths p.11 · science p.132 · electricity·Ohm's law inline).** The panel could cite an exact page and never show one: the affordance was **BUILT AND DORMANT** (gated on `ncertPage`; **zero of 54 rows carried one**). **#457** = data only — **54→73 rows**, **65** with a **PDF-verified** page (folio **AND** section heading required; **never** derived from a spec field — `page_pdf` is 0-based in some specs and 1-based in others, Light's is plain wrong, and the `source_ledger` misplaces electricity), coverage **13→22 topics**, **39 concepts deliberately REFUSED**, `data.ts` `306 added / 0 deleted`. **#459** = the ceiling removed: **in-play exam figure → real figure → NCERT page → interactive → gap** (**15/73 rows change**; a whole-chapter interactive no longer beats an exact page), **fail-closed** to the honest gap when Storage doesn't answer (`ncert` is the ONLY body kind whose asset isn't proven before render), plus `hasNcertPage` plumbed to the prompt builder's doorstep (**prompt text byte-identical — the model still doesn't know pages exist**). **★★ Its prerequisite was the whole ballgame:** `catalogueFiguresForTopic` hid every `best.kind==="none"` row ⇒ the promotion would have been **dead code for the one row it was built for**. **★★ PHOTOSYNTHESIS IS A VOCABULARY GAP, NOT A COVERAGE GAP** — no `boardEssentials` row exists; the CI label gate did its job **by refusing** ⇒ [FU-TUTOR-VOCAB-BRAIN-ROW] (same shape, human brain Fig 6.3). **No cell moves — §2a depth; `Verified` NOT re-claimed (#444 precedent), and Stage 3's own live-verify items remain pending.** New: [FU-CATALOGUE-SYNC-GUARD] · [FU-NCERT-OFFSETS-MATHS-CH9] · [FU-SCOPE-GUARD-HANDOFF-LANE]; **[FU-TUTOR-NCERT-PROACTIVE-MENTION] UNBLOCKED** (field CONFIRMED to survive `normalizeFigures`); **[FU-TOPICHUB-LENSPOWER-ANCHOR] CONFIRMED** (NCERT defines lens power in **Light ch.9 §9.3.8 p.157**, not the eye chapter). _Prior:_ **★ Stage 1 + Stage 2 + STAGE 3 all LIVE behind `/tutor` (premium-gated) — the fresh tutor's 3-stage build is COMPLETE.** **Stage 3 = the explanation panel (#448 `0e42e16`), D-TUT-13 closed:** split desktop / overlay mobile; **exact-match-or-nothing** resolution (D-TUT-15 — unknown concept → nothing, never a wrong figure); `[[figure:<conceptKey>]]` sentinel mirroring `[[offer:…]]`, server-validated against the topic's closed curated set; **interactive = an OFFER, never auto-embedded**; **5/7 hard gaps filled as NCERT-traced committed `.svg`** (3 traced / 4 original, each labelled); **D-TUT-16's cache deliberately NOT built** (mirrors a prod-dead cache ⇒ would regenerate an unreviewed diagram per student); optional `questionId` seam added to `buildTutorPath` (omitted ⇒ byte-identical). ~~**`Redesigned` 🟡 is deliberate — the OLD tutor is STILL LIVE on Topic Hub**~~ **— SUPERSEDED by #512: the old tutor is retired from the live product and `Redesigned` is now ✅.** (Historical: the drawer was reached from `ConceptSpine` **and** the dead `TopicHub.tsx`; `[FU-TUTOR-LEGACY-RETIRE]` was BLOCKED and its "dead files" premise verified WRONG — `mentor.cjs` has 3 live routes and only `TutorDrawerV2` was truly dead. ~~**That caution still governs PR-2: `/api/mentor` and `MentorSolveDrawer` are LIVE and must survive the deletion pass.**~~ **— THIS WAS FALSE, and #516 disproved it: both were dead (mounted-but-unreachable / no product caller) and are deleted. The caution itself was sound - verify before deleting - but its conclusion came from reading a MOUNT instead of tracing a TRIGGER.**) **`Verified` ✅ carries Stage 1+2's own pass and is PARTIALLY STALE: Stage 3's live-verify (atmospheric refraction + the reactions scheme) is PENDING.** Remaining: [FU-TUTOR-LAST-2-GAP-FIGURES] (unblocked) · [FU-TUTOR-INCHAT-QUESTION-UPLOAD] · [FU-TUTOR-READ-QP-RECORD] · `<EquationInput>` into the composer (deferred). _Stage 1+2 record:_ **Stage 1 + Stage 2 LIVE behind `/tutor` (premium-gated), owner live-verified incl. 360px.** Stage 1 = the fresh `/api/tutor` chat shell (#425 `2864be9` + #426 `d3c7be2`); **Stage 2 = the round-trip (#428 `7ef4bcf` + the six fixes #432 `65fdf85`), owner-live-verified.** FRESH engine (D-TUT-12): new `/api/tutor` (stateless → honesty-guard structural, tutor reads `practiceInsights`/`sessionRecords` but NEVER writes a grade) + new UI; ZERO old-engine imports; old `TeachFlow`/`ConceptTeachDrawer` KEPT as fallback until the new tutor is fully verified. Durable `tutorSessions/{uid}` session survives close/reopen (real continuity memory). Round-trip: **Practise → Quick Practice concept-filtered (returns via `practiceInsights`)** + **Get-marked → Check & Improve (returns via `sessionRecords`)**, both back into the SAME thread with a reframed opener; ONE intent-driven CTA via the `[[offer:…]]` sentinel (server-stripped); demonstrations pull a VERIFIED bank question. `resolveCanonicalSlug` only; nameless/board-voiced; two-panel scaffold (explanation panel a CLOSED Stage-3 placeholder). **NEXT = Stage 3 (explanation-panel visuals: `conceptVisualCatalogue` D-TUT-14 + matcher fix D-TUT-15 + AI-gen gap-fill D-TUT-16) — SEPARATE dispatch, not started.** [FU-CONTEXTUAL-TUTOR-REBUILD] resolving via the staged build; [FU-TUTOR-LEGACY-RETIRE] after Stage 3. Live FUs: [FU-MATHTEXT-COMMAND-CORRUPTION], [FU-QUICK-PRACTICE-DURABLE-SURFACE], [FU-RETURN-TICKET-CONTRACT], [FU-PRACTICE-COUNT-PASSTHROUGH], [FU-TUTOR-INCHAT-QUESTION-UPLOAD]. **#435 (`fd57db1`) fixed the MathText command corruption that was visible in tutor turns — cos²A/sin²A now render as real maths (owner live-verified). NO tracker cell moved: this was shared-renderer infra, not a tutor-surface change; the Tutor row was already ✅ where applicable. Stage 3 (explanation-panel visuals) remains the open Tutor work — Redesigned 🟡 / MI 🟡 are Stage-3 gaps, untouched by #435.** |
| **Home** | Settling | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ | **#520 + #522 (trunk `2865432`, owner byte-reviewed both, LIVE-VERIFIED #522) — REDESIGNED END-TO-END ON BOTH VARIANTS.** The duplicated Worksheets hero is retired (it and Practice carried the *identical* destination `/practice-hub?source=home&returnTo=%2F`); a Tutor card takes the slot and opens a SHARED firebase-free `TutorPickerModal` honouring the §3 login/return contract (signed-out → `/login` carrying the chapter in `?redirect`, **never** `/tutor`, so `RequirePremium` is never bypassed — asserted across all 26 topics × both subjects, mutation-verified). MI rebuilt on the verbatim `MistakeIntelligencePanel` buckets, **no tutor CTA** (no single honest destination). Mobile: shipped scroll-snap carousel + dots, MI near the top, collapsed quick links, and the **signed-out SAMPLE MI panel restored** in #522 after #520 over-read spec §4. Cards carry the practice-hub side-and-edge accent (#520 had declared the spine and never painted it); **geometry byte-identical**, owner-re-verified. Mobile Home now carries the account avatar (**new capability** — `/browse` never had one). **NEXT: PR-B — the `DesktopShell` rail Tutor entry, now unblocked** (#519 lifted the ban; the picker was built firebase-free precisely so the shell can mount it). **MI is 🟡 deliberately**: DESKTOP reads real `getMistakeLogs(uid,7)`, but MOBILE renders the honest empty state (signed-in) / labelled SAMPLE (signed-out) — real mobile MI is an open product call. FUs: `[FU-HOME-BOARD-COUNTDOWN]` · `[FU-HOME-MEMORY-STRIP-VS-MI]` · `[FU-MOBILE-MI-REAL-DATA]` (re-scoped — bundle argument void). |
| **Landing** | Settling | ✅ | ✅ | ✅ | ✅ | — | 🟡 | confirm both widths. *(Pricing was split out to its own row 2026-07-27 — see below. Landing's scope returns to `Locked`.)* **WAVE 5D (#608 + #609): the signed-out landing now reaches the privacy policy.** COPY-1's audit found legal reachable from six surfaces but NOT from `/welcome` mobile, `/pricing`, or `/` + `/welcome` desktop - `isPublicLandingRoute` suppresses the global navbar and none of those pages imported shared chrome. #608 fixed MobileWelcome; #609 fixed desktop `Welcome.tsx` under a narrow owner-authorised exception to the CLAUDE.md sec4 ban, scoped to the footer mount alone. **Mounting it as a sibling would have been a SILENT NO-OP** - at >=1180px the landing is `height:100vh`/`overflow:hidden` with `.lt-landing-stage display:contents`, so a footer outside the stage is clipped with no scrollbar: in the DOM, green on every presence test, invisible to every student. Proven live by a `footer[aria-label=Legal]` count of 1 plus an `elementFromPoint` hit-test at 390/1024/1280/1440, signed out. **Scope Locked -> Settling: `[FU-LEGAL-CONSOLIDATE-UNDER-ONE-ROOF]` - the owner judges this footer harmful to a designed page and intends to relocate legal under one roof. Verified stays amber pending that.** |
| **Pricing** | Settling | ✅ | ✅ | ✅ | ✅ | — | 🟡 | **NEW ROW 2026-07-27, owner-ruled.** `/pricing` publishes the company's prices to the public **and to Google via JSON-LD**, and it now carries its own guard test — it was previously tracked as a line inside `Landing` reading "confirm both widths", which is not a proportionate account of a surface that sets revenue. **#539 (trunk `ff5cb527`) — ₹599/month + ₹4,999/board year published from a single `src/config/pricing.ts`.** The saving is **derived** (`599×12−4999`), never stored. ★★ Scope is `Settling` because the price proved to be a **cross-surface invariant, not a page**: five literals across four files, two of them live and route-mounted (`PracticeLimitGate:90` → `/practice`, `MockViewGate:189` → `/mock-paper`·`/chapter-test`·`/full-mock`). Shipping the page alone would have shown a student ₹599 on `/pricing` and ₹149 at the moment of upgrade intent. Guarded by `pricing.guard.test.ts`, which walks **all of `src/`** for **two shapes** — `/₹\s*\d/` and bare numeric in `price:` position — because the most dangerous instance (`Home.tsx:242`, `price: "149"` in JSON-LD) carries no rupee sign at all. Cross-surface test asserts the rendered block and the JSON-LD agree **with each other** as well as with the constant. Still owed: **live-verify ₹599 renders on `/practice` and the mock gates in production**, and confirm both widths. Residuals: `[FU-HOME-FABRICATED-SOCIAL-PROOF]`, `[FU-JSONLD-OFFER-SHAPE]`, `[FU-HOME-TSX-DEAD-FILE]`. **WAVE 5D (#608): `/pricing` now carries the legal footer** (new `PublicLegalFooter`; the two pre-existing footers are signed-in avatar dropdowns and could not be reused on a signed-out page). Same `[FU-LEGAL-CONSOLIDATE-UNDER-ONE-ROOF]` relocation pending. Also `[FU-LEGAL-FOOTER-REST-CONTRAST]`: the component default measures **4.49:1 rest against a 4.5:1 AA threshold**, and hover/`:focus-visible` measured **1.42:1** - the link vanishes exactly when a keyboard user selects it. #609 overrode it per-host; **the fix belongs in the COMPONENT** (`#969ea9` = 6.59:1 rest / 17.84:1 hover), a Wave 5E lane that makes #609's override redundant. |
| **Login** | Locked | ✅ | ✅ | ✅ | ✅ | — | ✅ | **#538 (trunk `694c81b3`, owner LIVE-VERIFIED end to end) — FORGOT-PASSWORD RECOVERY, ENUMERATION-SAFE.** Before this, zero `sendPasswordReset` / `forgot.?password` hits existed anywhere in `src/` or `server/`: a student who forgot their password lost the account, the progress and the Mistake Intelligence with it. `AuthContext` gains `sendPasswordReset` (purely additive, zero `-` lines); `Login` gains an **inline** reset state in the email pane, not a route, so `App.tsx` stays byte-identical. ★★ The defence is an **allowlist**, not the denylist the spec asked for: only request-shaped failures may surface (`invalid-email`, `missing-email`, `too-many-requests`, `network-request-failed`), and `user-not-found` / `user-disabled` / `invalid-credential` / **any future code** fall through to one neutral notice. It fails SAFE by construction — a denylist protects only the cases someone thought of. Load-bearing test asserts **byte identity** on `textContent`, not `contains`. Phone-only students have no password, so the entry renders in the email pane only and tab-switching clears it. Residual on this surface: **`[FU-SIGNIN-DISABLED-ACCOUNT-ENUMERATION]`** — `describeAuthError:911-912` still gives `auth/user-disabled` its own message on the SIGN-IN path while correctly grouping `user-not-found` with `wrong-password` at `:913-916`; same leak class, fix pattern already present in the same file. · **#512 (trunk `e19b2d1`, owner LIVE-VERIFIED) — POST-AUTH LANDING RE-POINTED OFF THE RETIRED `/onboarding` TO `/`.** All **four** live inbounds cut: `Login.tsx:876`, `SignUpPage.tsx:52`, `DesktopHome.tsx:294` and `MobileHome.tsx:448` (the two start-trial CTAs). **★ Wider than "new signups":** the `hasProfile` gate it replaces was **permanently `false`** — it read the **bare** key `lazytopper.profile.v2` while `studentCloudStore.ts:23` only ever writes the uid-suffixed `lazytopper.profile.v2:<uid>` — so **every** login, returning students included, was already being routed to the off-brand dark onboarding screen. Gate deleted (not repointed); `[FU-LOGIN-HASPROFILE-DEAD-KEY]` resolved. Referral crediting also moved **into** the auth-success effects here and on `/sign-up`, keyed on the real Firebase `uid` — both pages, because `AuthContext` exposes no new-user signal and a Google-first signup can complete on either; this also fixed a latent **double-credit** (the old fresh-timestamp id could never match `addReferralToCode`'s dedup). `?redirect=` / `state.from` stay `isSafeInternalPath`-guarded. ⚠ **`[FU-SIGNUP-UNSAFE-REDIRECT]` OPEN** — `SignUpPage.tsx:52` still returns `st.from` **without** that guard; pre-existing, deliberately not folded into a retirement PR. ⚠ The `/onboarding` route + `pages/Onboarding.tsx` remain **inert on disk** (App.tsx frozen) ⇒ `[FU-APP-TSX-FROZEN-RESIDUE]`. _Prior:_ none (Firebase live). |
| **Notes** (content track) | Settling | ✅ | — | ✅ | ✅ | — | ✅ | **v1.3 MERGED (#356, `629457e`) — template COMPLETE, owner live-verified.** v1.3 made the mindmap read as a **VISIBLE TREE** by default (per-branch `--mm-accent` rail + connector elbows + root › branch › leaf weight; open-state PRESERVED — the brief's "collapsed" premise was wrong: all specs are depth-2, already fully expanded at `useState(depth <= 1)`) and the note modal **near-full-screen** (92vw×92vh capped 1280px; mobile full-screen); kept the v1.2 ≤380px no-overlap win. Owner live-verified the tree + full-screen modal + **360px on a real device** → **Mobile + Verified flipped ✅**. v1.2 (#345): collapsible mindmap + per-step marks (schema 1.2, validator Rule 10) + note-as-popup + clickable NCERT page refs, proven across physics/maths/biology (light/quadratic/life-processes). **NOTES FAN-OUT COMPLETE (2026-07-12) — all 26 canonical topics specced + independently audited** (batches #365/#368/#370/#371/#372; Chemical Reactions = LOCKED chemistry exemplar; syllabus trims held — Heredity evolution-trimmed, Magnetic Effects motor/generator-trimmed). Clickable NCERT page-cites are **LIVE + owner-verified** (#375 `ncertPdfOffsets.ts` + owner-hosted `ncert/{subject}/ch{N}.pdf` + public-read rule + CORS; Trig p.114 / Heredity p.129 land exactly). Source-ledger `p.N` cites made clickable too via [FU-LEDGER-CLICKABLE-CITES] (PR #376, in review). **Surface ✅ COMPLETE.** |

## 2a · DISCOVERED-SCOPE LOG (scope that emerged AFTER a surface was first planned)

### 2026-10-05 - Wave B-15 (`#935`, `#940`) - a question's identity is not its printed number; the re-opened paper is its own state; the Tutor's server prompt and the practice card's "retry" are scope too

**Surfaces: Check & Improve, Tutor / Learn, Quick Practice.** Each `Scope` already reads **Settling**, so no cell changes.

- ⚠ **DISCOVERED (Check & Improve): a paper's question identity must be a per-question id, never the printed number.** With two printed "Q5" on one paper, the client topic map (keyed by `qNumber`) filed the first under the second's chapter and the server graded it on the second's answer (OR-LIVE-2 M3, pre-existing); MI identity inside one grade and per-question uploads are keyed the same way *(agent-reported; builder-reported)*. The client half waits for Controller A's detect-v2 `questionId`; the server half is A's PR-3 C8. `[FU-B15-DUP-QNUMBER-TOPIC-MAP]`, `[FU-B15-DUP-QNUMBER-IDENTITY]`, `[FU-UPLOADS-KEYED-BY-QNUMBER]`
- ⚠ **DISCOVERED (Check & Improve / Full Mock): a paper re-opened from history is its own surface state.** Re-opened, a mismatch paper loses the owner's sentence, the C&I sheet opens below the fold at 390, and the Full Mock chapter lens drops a 1-mark item *(agent-reported, OR-LIVE-2)*. `[FU-B15-REOPEN-MISMATCH-WORDING]`, `[FU-B15-REOPEN-SHEET-BELOW-FOLD-390]`, `[FU-B15-FM-REOPEN-LENS-DROP]`
- ⚠ **DISCOVERED (Tutor / Learn): the honest wording reaches into the server prompt.** `server/prompts/tutorSystemPrompt.cjs:211` states a count ("Most common recent slip: X mistakes."), outside both lanes' allowlists *(builder-reported)*. `[FU-B15-TUTOR-BRIEF-SERVER-WORDING]`
- ⚠ **DISCOVERED (Quick Practice / the practice card): what counts as a retry.** Collapsing a click and its written check into one attempt (latest wins) means a later practice of the same question replaces the earlier one; the owner rules the semantics *(builder-reported; controller decision)*. `[FU-B15-PRACTICE-CARD-RETRY-SEMANTICS]`

### 2026-10-04 - Wave B-12 (`#920`) - "several pages, every path" stops at a batch body the client lane cannot change

**Surface: Quick Practice.** `Scope` already reads **Settling**, so no cell changes.

- ⚠ **DISCOVERED: Quick Practice collect mode cannot take multi-page.** Its per-question uploads share ONE 8 MB batch body across up to 12 answers (`server/routes/checkSolution.cjs:52`, `:2738-2785`), so a 3.2 MiB PDF per answer cannot be guaranteed to fit; the server was forbidden in UPLOAD-2, so collect mode gets a single compressed, croppable photo (CONTROLLER DECISION UNDER OR-AUTO, PENDING OWNER AUDIT). Spec R6 "every path" is disproved for this one path *(builder-reported)*. `[FU-UPLOAD-COLLECT-MULTIPAGE]`, `[FU-UPLOAD-BATCH-BODY-BUDGET]`

### 2026-10-03 - Wave B-10 (`#910` · `#912`) - a page every sign-up was said to see is reachable by none, a theme the tokens serve is never shown, and a path redaction has a second sender

**Surfaces: Onboarding, Pricing (Basic list), analytics.** Only Pricing has a §2 row, and its `Scope` already reads **Settling**, so no cell changes.

- ⚠ **DISCOVERED: Onboarding is not on the sign-up path.** No live code navigates to `/onboarding`; `Login.tsx` lands a new sign-up on `/`, and the only `navigate("/onboarding")` was in the retired Dashboard (deleted by `#910`). The F1 copy fix is correct but reaches only a direct visit. `[FU-ONBOARDING-UNREACHABLE-FROM-SIGNUP]`
- ⚠ **DISCOVERED: the dark theme is unreachable live.** `ThemeContext.tsx` pins `data-theme="light"`; the Basic list's dark tokens are AA but test-verified only. `[FU-THEME-DARK-UNREACHABLE]`
- ⚠ **DISCOVERED: analytics has a path sender outside the app's redaction.** GA4's automatic `user_engagement` reads `page_location` from the `gtag('config')` snippet in `index.html`. `[FU-INDEXHTML-PATH-PII-VERCEL-BEFORESEND]` (LOW)

### 2026-08-09 - Wave ME-B (`#647` · `#649`, both DRAFT) - a reader shipped without its producer, and the concept row turned out to have no key

**Surface: Topic Hub.** `Scope` already reads **Settling**, so no cell changes — the discovery is
recorded here because **it moved work into another lane's allowlist, which is exactly what §2a
exists to catch.**

- ⚠⚠ **DISCOVERED: `?concept=` arrival is TWO halves, and only one was scoped.** `TOPICHUB-1` built
  the **reader**; **nothing in the product emits the parameter.** `buildDesktopTopicHubPath` cannot
  (`DesktopRouteContext` is `{source, returnTo}` only) and **HPQ does not link to `/topic-hub` at
  all.** ⇒ the **producer half** was undiscovered scope, and it moved into **`ME-2`'s** allowlist
  along with `lazytopper/src/lib/desktop/navigation.ts`.
  ➜ **IF `ME-2` DOES NOT SHIP, `#647` IS DEAD CODE.** Owner-ratified (`R6`).
  `[FU-TOPICHUB-CONCEPT-PRODUCER]`
- ⚠ **DISCOVERED: a concept row has no stable identifier.** `BoardConcept` carries **no key field** —
  **the row's identity IS its name** — so the URL must carry the **verbatim `boardEssentials` label**,
  URI-encoded. ⇒ **an editorial rename of a concept label silently breaks every `?concept=` link ever
  shared or bookmarked.** That is a data-model question this board did not know it had.
  `[FU-CONCEPT-LABEL-IS-THE-ONLY-CONCEPT-ID]`
- ⚠ **DISCOVERED: three separate resolvers were tried and all three were wrong** —
  `resolveCanonicalSlug` (chapter keys, not concepts), `conceptKeyForLabel` (**~35% silent-null**,
  resolves against the tutor FIGURE catalogue) and `conceptForBankQuestionId` (**not an existence
  test**; ~9% would have been wrongly demoted). **The working answer was exact match on
  `actionable.boardEssentials[].name`.** `[FU-CONCEPT-RESOLVER-SILENT-NULL]`

**Surface: Me / Progress.** ⛔ **No scope recorded and no cell touched.** `ME-2` did not run.
⚠ **But one hazard now sits on that surface and belongs on this board:** `#646` added
`<AccountDataControls />` to `MeProgressPage.tsx` as its **last section**, and **`ME-2` rebuilds that
file wholesale.** **Deleting it would silently remove a student's DPDP data-download and
account-delete controls.** ⇒ **a privacy regression shipped by a redesign** — recorded here because
it is a cross-surface interaction neither arc owns alone.


### 2026-08-06 - Wave 5E (#611-#617) - the batch-grading arc built, and NOTHING a student can reach yet

**Surfaces moved:** **Quick Practice** -- **Scope Locked -> Settling.** Nothing a student sees has
changed **yet**: `#611` (the batch caller) and `#617` (the graded answer sheet) are both merged and
**DORMANT**. Also **the public root** -- robots, sitemap, llms.txt and favicon now serve at the root
(`#612`/`#613`, owner-authored); **Google had never fetched the sitemap.**

**Scope discovered after planning - and it is why Quick Practice is no longer Locked:**

1. **Quick Practice is becoming EXAM-SHAPED.** Owner-ruled: nothing grades per question; **one
   batched call at Finish**; then a scorecard across the set plus per-answer board-style depth.
   That is a change to the **learning loop**, not a feature addition, and it was settled only after a
   lane returned BLOCKED for encoding the product decision implicitly.
2. **The graded sheet is a ROUTE, not a modal.** ~1,877px of content inside a 540px card at 1024px --
   measured. **And a graded paper is something a student comes back to**: a modal cannot be linked,
   bookmarked or reached from history. ⇒ **`App.tsx` and `SurfaceHistory` are now in this surface's
   scope**, which they were not when it was marked Locked.
3. **Batching covers PHOTO working ONLY.** `WorksheetGradeQuestionInput` has no `textAnswer` field, so
   typed working returns `typed-no-channel`. **Do not record batching as complete.**
   `[FU-BATCH-TYPED-ANSWER-NO-CHANNEL]`
4. ** THE SURFACE IS BUILT AND UNREACHABLE UNTIL `WIRE-2`. ** `#578`, `#611` and `#617` are all
   merged and called by nothing. **`WIRE-2` is the single lane that ends all three.**
5. **`[FU-SCORECARD-DESKTOP-SCROLL-CEILING]` affects TRUNK**, not just this surface: `max-height`
   below 1024px against a `position:fixed` dim leaves a long variant's head and footer -- **return
   ticket included -- unreachable with nothing to scroll.**

### 2026-08-05 - Wave 5D (#606-#609) - a legal gap on the front door, two briefs whose headline premises were already shipped, and a stacked PR that deadlocked with its own base

**Surfaces moved:** **Landing** - the signed-out desktop front door (`/` signed out, `/welcome` at
>=1024px) now reaches the privacy policy (`#609`); **Landing (mobile)** and **Pricing** likewise
(`#608`). **HPQ / Predicted** - the evidence-base figure now reads one authoritative constant instead
of a literal (`#608`). **Quick Practice protection** - blanket ban replaced by persist contract tests
(`#606`). **The `/api` proxy** - its privileged-header strip now has executable coverage (`#607`).

**Scope discovered after planning - and Landing goes Locked -> Settling because of it:**

1. **Landing -> Settling. `[FU-LEGAL-CONSOLIDATE-UNDER-ONE-ROOF]`.** The audit's real finding was that
   legal was ALREADY reachable from six surfaces and missing from three, not the wholesale gap the
   brief described. Fixing it exposed a design question the owner then ruled on: he judges a public
   footer harmful to a designed landing page and intends to relocate legal under one roof, reached
   from the avatar and the door. **Merged as-is; he verifies live, then relocates.** The compliance
   point is the COLLECTION point - the sign-up door, which already links and is pinned by a test.
   The landing and pricing footers are belt-and-braces. Whatever the design becomes, **the policy
   must stay reachable from the door before the button is pressed.**
2. **`Welcome.tsx` required a narrow exception to the CLAUDE.md sec4 global ban.** COPY-1 stopped
   rather than touch it, which was correct; the owner authorised the footer mount alone. Scope
   discovered: the mount is not a one-liner. At >=1180px the landing is `height:100vh` /
   `overflow:hidden` with `.lt-landing-stage display:contents`, so a footer mounted outside the stage
   is clipped **with no scrollbar** - present in the DOM, green on every presence test, invisible to
   every student.
3. **`[FU-LEGAL-FOOTER-REST-CONTRAST]` - the new component ships below AA.** 4.49:1 rest against a
   4.5:1 threshold, and 1.42:1 on hover/`:focus-visible`, so the link vanishes exactly when a keyboard
   user selects it. `#609` overrode it per-host; **the fix belongs in the component** and is a 5E lane.
4. **`pages/app/Intent.tsx` is route-registered but unreachable** (`/pricing` 1 inbound nav,
   `/intent` 0). A dead-surface decision, not a copy fix. `[FU-EVIDENCE-BASE-INTENT-SURFACE-DEAD]`
5. **`BATCH-2` is still blocked.** `#606` lifted only the Quick Practice service ban;
   `ResultsScorecard.tsx` remains banned by BOTH C&I gates and needs two amendments in one PR plus a
   from-scratch component suite - it has no component test today.

### 2026-08-04 — Wave 5C (#601–#604) — a question bank that was live when everyone believed it inert, and three spec errors that belonged to the spec

**Surfaces moved:** **Check & Improve / SolutionChecker** — the paid CTA now shows its lock *before*
the tap, completing the explained → enforced → **visible** trio (`#602`). **Science question bank
(Heredity, Magnetic Effects)** — 40 defective Section A items removed from student-reachable packs
(`#603`). **CI itself** — a docs-only fast path, and SEC-1's two previously ungated server suites
wired in (`#604`). **`App.tsx` protection** — blanket ban → targeted tests (`#601`).

**Scope discovered after planning — all four lanes, and Scope is Settling on none of them:**
1. **★★ The two `pack1` files were ALREADY IMPORTED and live to students.** Both the brief and the
   owner's ruling assumed they were inert. They were consumed via `canonicalQuestionBank.ts` by 28
   modules. ⇒ **the remedy changed from "remove a landmine" to "stop live harm"**, and the owner's
   whole-file ruling was **withdrawn** once the lane proved 48 of 79 sound and the defect confined to
   Section A. **The cofounder's importer grep had a `-v` filter that excluded the path substring, so
   it could not have found them, and there was no control on the absence claim.**
2. **GATE-3's four named parents were not render sites at all** — they are `useSubscription`
   consumers. **There are two render sites and none of the four is one.**
3. **`scope:guard` cannot live in a CI fast path** — it reads the working tree, so a clean CI
   checkout measures `inspected=0` and passes forever.
4. **`lane_overlap.mjs` `GATED_FILES` survives the `App.tsx` lift**, so ME-PROGRESS still draws an
   owner review even though the zero-diff ban is gone.

★★ **The wave's subject: EVERY LANE DISPROVED PART OF ITS OWN SPEC — and all three spec errors were
the cofounder's, not the lanes'.** The corrective is not "brief harder"; it is that **a brief's
factual claims are hypotheses a lane must test with a control**, and *"IF THIS SPEC IS WRONG, YOUR
VERIFIED FINDING WINS"* is what made each correction reachable — including one that overturned the
owner's own ruling.

### 2026-08-03 — Wave 5A (#579–#582) — the paywall sells retired surfaces, a blocking gate depends on domain reputation, and MERGED turned out not to mean DEPLOYED

**No Scope cell moves.** Pricing and Check & Improve are **already `Settling`**; Login is `Locked` and nothing here is a new necessary piece for **its own** definition-of-done — the paywall copy belongs to **Pricing**. The rest is tooling, infrastructure and owner/DNS work. Logged because each changed the *shape* of the remaining work.

- **★★ The paywall's CONTENT is scope nobody had counted, and it is launch-blocking.** The "Choose a Plan" modal lists **Smart Study Planner, Daily Focus Mix, Full Analytics Dashboard** and Chapter Hub. **Study Plan, Daily Mix and Dashboard are RETIRED SURFACES** — the standing rule is that a reference to them is evidence of **deadness, not liveness**. ⇒ **the product is selling four things it no longer ships, to a student being asked ₹599.** *This is the anti-fabrication doctrine applied to commerce, and no gate in this project can see it.* The modal also offers **no "Keep using Basic" exit** — it tells a student the product is over rather than what they still have — and renders correct copy in an **error-red box**, because *a locked feature is not a mistake the student made.* ⇒ **the fix belongs inside GATE-2's spec, which replaces this modal; a separate lane would collide with it on the same file and land the wrong one second.** → `[FU-UPGRADE-MODAL-SELLS-RETIRED-FEATURES]` · `[FU-UPGRADE-MODAL-NO-BASIC-EXIT]` · `[FU-GATE-COPY-STILL-READS-AS-ERROR]`
- **★★ A BLOCKING gate can be defeated by something outside the repo entirely.** The email-verification gate shipped correct and works — and the mail **lands in Spam**, because Gmail has prior spam reports against `lazzyy-topper.firebaseapp.com`. **A new email/password student cannot enter until they click a link in a folder they will not open.** ⚠ **Google and phone bypass the gate, so this is invisible in owner testing while affecting every email student.** Fix = a Firebase **custom action-handler domain on `lazytopper.com`** + authenticated SMTP ⇒ **owner/DNS work, not an agent lane.** ★ *The spec predicted the spam risk and required a spam-folder prompt; the prompt shipped and the deliverability cause did not — the mitigation was right and insufficient.* → `[FU-AUTH-VERIFY-EMAIL-DELIVERABILITY]`
- **★★ The DEPLOY layer sits below every gate — and this time it bit, on two targets rather than one.** Wave 3 recorded that nothing in CI can observe what is deployed. Wave 5A shows the sharper version: **Vercel and Railway build independently from the same trunk and DIVERGED for ~2 hours**, so the server enforced a rule the client had no code to explain. ⇒ **a surface is not verified until BOTH deployments are confirmed by asking the running system.** ⚠ **Vercel "Redeploy" rebuilds the ORIGINAL commit, not the branch tip**, and branch protection makes a **Deploy Hook the only manual trigger.** → `[FU-DEPLOY-SPLIT-RAILWAY-VERCEL-DIVERGENCE]` · `[FU-DEPLOY-HOOK-IS-THE-ONLY-MANUAL-TRIGGER]`
- **★ Entitlement is a DERIVATION, and every surface that reads it inherits that.** The effective tier is `applyExpiry(repairInterruptedTrial(...))`, order load-bearing — not the stored `tier` field. Any future surface that gates on tier must not re-derive it differently: **both directions are wrong**, and an unelapsed `{tier:"free", plan:"trial_7day"}` is what the activation defect writes for every new signup. → `[FU-ENTITLEMENT-TIER-DERIVATION-DUPLICATED]`
- **★ Login's verification gate is page-scoped, and app-wide is a different surface's scope.** Making it app-wide needs `RequireAuth` / `App.tsx`, which are out of every current allowlist. **Recorded so the limit is not mistaken for coverage.** → `[FU-AUTH-VERIFY-NOT-APP-WIDE]`
- **★ Two dead things were confirmed LIVE rather than inferred, and both are their own lanes.** `/api/user/progress` **503s on every real session** (production HAR) → PG-1; and `<link rel="canonical" href="https://lazytopper.app/">` is **live in production on a domain never owned** → META-1, **suppressing search presence today.** → `[FU-PG-DEAD-ENDPOINT-LIVE-503]` · `[FU-META-CANONICAL-DEAD-DOMAIN]`


### 2026-07-29 — Wave 3 (#557–#563) — entitlement was never one surface, a guard could not see its own repo, and the deploy layer sits below every gate
**No Scope cell moves.** Check & Improve, Home and Pricing are **already `Settling`**; the other discoveries are tooling/infrastructure. Logged because each changed the *shape* of the remaining work, and because a wave that discovers scope and says nothing is indistinguishable from one that looked at nothing.

- **★★ Entitlement: the goal was not achievable inside one lane, and the routes were miscounted.** "Close the self-granted premium path" was specced as ONE Firestore rules change. It spans `firestore.rules` **and** `lazytopper/src/`, and there turned out to be **three** routes, not two — the third a **forged trial**, `tier:"trial"` being treated exactly as `"premium"` at 40 sites while `trialEndDate` was a client-supplied ISO string. **Merging the first PR and calling premium secured would have been false**, and was explicitly refused as a status. Closed only after **both** PRs merged **and** the deployed rules were read back from the Console.
- **★★ The deploy layer is outside every gate this project owns.** Nothing in CI can observe what is actually deployed — a merged rules file, a Railway env var, a Console setting can all diverge from trunk silently and indefinitely. Discovered the hard way: a deploy from a stale checkout re-shipped six-commit-stale rules and reported success. ⇒ **A lane whose outcome depends on a deploy closes on the DEPLOYED state.** Scope on *process*, not on a surface, and the wave's most transferable finding.
- **★ The grading-server surface's allowlist was incomplete — twice over.** **Two** gates banned the grader, not one, and amending only the allowlisted gate would have left the next PR red on the other **while looking like it had unblocked it**; and shipping a test without the `lazytopper/package.json` wiring would have been a silent no-op — *a test nobody runs guards nothing*. Scope grew by one gate and one manifest, owner-approved and declared in the PR body.
- **★ The ops-gates surface has guards nobody runs.** `agent3_uiux_guard` was **RED (3/7) and unread through three redesigns** because nothing invokes it; `repo_boundary_acceptance.mjs` audited **1 of 13 top-level trees** while keeping a stale private copy of the classifier; `ux_focus_acceptance.mjs` still reads a file that no longer exists. **Impact today: zero, because none of them is wired** — which is precisely the finding. → `[FU-GUARD-1-A]`, `[FU-GUARD-1-B]`, `[FU-GUARD-1-C]`, `[FU-UX-FOCUS-ACCEPTANCE-HOME-FIXTURE]`.
- **★ Home's returning-visitor story is scope, not a feature.** The product has **no returning-visit signal at all**; #557 added a per-feature counter for its own use. Any future "has returned" gating needs a **shared helper**, added once. → `[FU-NO-RETURNING-SESSION-SIGNAL]`. And `landingMemory.hasProfile` is **permanently false** — a uid-suffixed key read without its suffix, the second instance of that class in this codebase — which today gives a returning student the first-time-visitor layout on **both** Home pages. Fixing it is a behaviour change on two live surfaces and needs its own scoped PR with screenshots. → `[FU-LANDINGMEMORY-HASPROFILE-DEAD-KEY]`.

### 2026-07-26 — Pricing (#539) — the price was never one surface, and this board had no row for it
**RESOLVED 2026-07-27: `Pricing` is now its own row (owner ruling), and `Landing` returns to `Locked`.** The lane was scoped to `PricingPage.tsx`. It is now established that the published price is a **cross-surface invariant**, not a page, so the surface as previously scoped was wrong rather than incomplete — and the board's own shape was wrong too: a surface that sets revenue and feeds Google's price display was tracked as a sub-line of `Landing` reading "confirm both widths". Owner ruled **add the row, do not widen `Landing`** — it has its own guard test and its own live-verify debt, so it deserves its own line.

- **★★ The price lived in five places across four files, two of them live and route-mounted.** `PracticeLimitGate.tsx:90` (wraps `/practice`) and `MockViewGate.tsx:189` (wraps `/mock-paper`, `/chapter-test`, `/full-mock`) both published **₹149/month**, alongside `Home.tsx` at `:506` (visible block, plus retired ₹349/3-month and ₹999/year tiers), `:242` (JSON-LD `Offer`) and `:11` (meta description). Shipping the pricing page alone would have told a student **₹599 on `/pricing` and ₹149 at the exact moment of upgrade intent** — the worst possible place for the contradiction.
- **★★ The most dangerous instance carried no rupee sign.** `Home.tsx:242` was `price: "149"` inside JSON-LD. A guard written to the literal instruction ("no rupee price literal in `src/`") would have passed while missing the one value Google indexes and displays. The guard therefore checks **two independent shapes** and mutation-proves each separately; before demonstrating the second, the agent first confirmed the mutated line contained **zero** rupee signs, so the point is evidenced rather than asserted.
- **Cure is structural, not textual.** `src/config/pricing.ts` is the single source of truth, the ₹2,189 saving is **derived** (`599×12−4999`) rather than stored, and the guard walks **all of `src/`** (>200 files asserted) rather than a hand-listed set — a fixed list cannot catch the fifth surface, which is the entire purpose. A cross-surface test asserts the rendered block and the JSON-LD agree **with each other** as well as with the constant.
- **★ THIS BOARD HAS NO `Pricing` ROW.** The nearest surface is `Landing`, whose entire Next-action cell reads *"confirm both widths"*. A surface that publishes the company's prices to the public and to search engines has been tracked as a width check. Flagged for the owner rather than invented into the matrix. **RULED 2026-07-27: add the row, do not widen `Landing`** — `/pricing` publishes to Google via JSON-LD and carries its own guard test, so it gets its own line. `Pricing` is now a first-class surface at `Settling`; `Landing` returns to `Locked`.
- **Residual on this surface:** `[FU-HOME-FABRICATED-SOCIAL-PROOF]` (`Home.tsx` publishes `aggregateRating 4.8 / reviewCount 2340` as JSON-LD plus "12,800+ students" in prose — a §5 doctrine violation and, as structured data, exposed to Google's fabricated-review policy), `[FU-JSONLD-OFFER-SHAPE]`, `[FU-HOME-TSX-DEAD-FILE]`.

### 2026-07-22 — Home (#520 + #522) — a redesign shipped a duplicated slot's cure, then shipped two defects of its own that only live-verify caught
**Scope stays `Settling`** — PR-B (the DesktopShell rail Tutor entry) is the remaining known piece, and it is now unblocked. Logged because it corrects the board and changes how the next lane should verify.

- **★★ The duplicated hero was real and is gone.** The Worksheets card and the Practice card carried the *identical* destination string `/practice-hub?source=home&returnTo=%2F` — a literally duplicated slot on the product's front door. Retired; worksheets stay reachable at the hub + the quick-strip tile. **Mobile carried a second, independent duplicate** (`What scores most` and `What's likely in 2027` both → `/exam-trends`) because `MobileHome` hardcoded its titles inline. Both variants now render one shared inventory, so they cannot drift again.
- **★★ A CONVERSION SURFACE REGRESSED, GREEN, AND THE BOARD WOULD NOT HAVE SHOWN IT.** #520 deleted the signed-out SAMPLE Mistake-Intelligence panel from mobile `/browse` by over-reading spec §4's *"real data only"*. Every gate passed. It was caught only because the removal was flagged prominently in the PR description. **Restored in #522** with the sample label made *structural* (badge and figures in one containment-asserted block). **The doctrine: "real data only" forbids fabricated stats presented as a student's OWN — not a clearly-labelled sample.**
- **★★ A STYLING TOKEN WAS DEFINED AND NEVER CONSUMED — invisible to every gate.** #520 declared the card `::before` accent spine and never gave it a `background`, so `HOME_ACCENTS.spine` never painted. The cards shipped "styled with a no-op". tsc, the linter, the matrices and the tests all pass on that. **Only rendering the surface and measuring the computed style catches it.** Fixed in #522 with the practice-hub "side and edge" treatment; geometry byte-identical and owner-re-verified.
- **★ The mobile chrome record on this board was wrong in the brief, not in the code.** `/browse` is in `isMobileSelfChromedRoute` — it has **no `MobileShell` wrapper and had no account avatar**. The avatar added in #522 is a **NEW capability on this surface, not a restored one**; `MobileAccountMenu` was extracted out of `MobileShell` (character-identical body) so a self-chromed route can mount it without stacking two headers.
- **★ The "firebase-free" boundary recorded for this surface was FALSE.** `MobileHome` already pulled firebase — and `mistakeLogService` itself — via `useSubscription` and `AuthContext`, before #520. `[FU-MOBILE-MI-REAL-DATA]`'s bundle rationale is **void**; it is now purely a product decision. Corrected in-file and pinned by a characterisation test.

### 2026-07-21 — Tutor / Learn (#516, PR-2 of 2) — a recorded "LIVE" surface turned out to be dead, and two briefed deletions turned out to be load-bearing
**No Scope cell moves — Tutor was already Settling.** Logged because it corrects the board and changes how the next lane should verify.

- **★★ The board itself carried a false liveness claim.** `MentorSolveDrawer` was recorded as "LIVE in PracticePage" and used to justify keeping `/api/mentor`. It was **mounted but unreachable**. The error came from reading a mount, an import and a state gate — all normally reliable signals — instead of tracing the trigger, which landed in an unused `_`-prefixed binding three levels deep. **Any future retirement must trace triggers, and the board's own liveness claims are not evidence.**
- **★★ Two briefed deletions were load-bearing and were reversed.** `types/mentor.ts` is a shared type module feeding 33-importer `aiClient` and the live grading stack (misleading filename). `server/routes/mentor.cjs` re-exported two helpers into live surfaces including `/api/more-like-this`. **Check a module's exports and a file's importers before believing its name or its brief.**
- **★ Second-order cascades are real and invisible to import graphs.** Deleting 5 suites broke 8 scripts that *spawned* them; deleting 1 browser journey broke the runner that *imported* it, which would have taken 4 unrelated journeys down. **Grep for who invokes, not only who imports.**
- **★ The ops-sweep plan was too aggressive and reading corrected it.** "Retire ~8 wholly-dead scripts" → only 1 was mostly-dead; all 23 also asserted on surviving files. **Zero retired; all surgically fixed**, keeping surviving AND-conjuncts.
- **★ A third lane has now left residue behind the over-broad `App.tsx` freeze.** MockBuilder, onboarding, and now the tutor cluster's stale comments. The case for narrowing that guard is now three lanes strong.

### 2026-07-21 — Tutor / Learn + Topic Hub (#512, PR-1 of 2) — the retirement's fallout was an order of magnitude larger than audited
**Neither surface's Scope cell moves — both were already Settling.** Logged because the *shape of the remaining work* changed.

- **★★ The prior audit was wrong three times; re-verifying at trunk is what caught it.** (a) ops-script coupling: **2 claimed → 16 hard-`readText`** a to-be-deleted path (~27 files referencing) — **this alone forced the one-PR plan to become two**; (b) `ConceptSpine.test.tsx` asserts "Teach me" in **three** places, not two — the missed one (`:107-110`) would have landed the PR **red**; (c) deleting `pages/TopicHub.tsx` is **forced, not optional** (it imports `ConceptTeachDrawer`), so the ops fallout was never dodgeable. **An audit is a starting hypothesis, not a spec.**
- **★ Retiring "Teach me" was a PRODUCT removal.** The audit's own premise — that the mount was latent — was wrong: the button was unconditional on every concept row. Scope reclassified from janitorial to product, which is why it needed an owner ruling and a live-verify.
- **★ A second lane has now left residue behind the over-broad `App.tsx` freeze** (`[FU-APP-TSX-FROZEN-RESIDUE]`, joining `[FU-APP-TSX-DEADCASE-+-OVERLAY-FREEZE]` from MockBuilder #505). Two independent lanes blocked by one guard is the argument for narrowing it from "App.tsx zero-diff" to "the relevant route elements unchanged".
- **★ `[FU-OPS-SCRIPTS-PATH-COUPLING]` is a standing structural debt**: ~27 `scripts/ops/*.mjs` hard-read product files by path and none are CI-gated, so the coupling **rots invisibly** until a deletion exposes it. PR-2 clears the tutor-adjacent ones; the general hardening pass stays open.
- **Deferred to PR-2 (not started):** delete the 7-file old-tutor cluster; retire the wholly-dead ops scripts and surgically fix the mixed ones. **Explicitly rejected: swallowing ENOENT in `readText`** — vacuous green.
The record of how each surface revealed its true shape. Each entry: what was discovered · why it became necessary · where it went (PR / queued). This is not noise — it is the most reusable artifact here: it teaches us to predict the *next* surface's hidden scope (Chapter Test will discover its own equivalents).
- **Tutor / Learn** (the explanation panel's NCERT page — #457 `084442b` + #459 `27e6ec2`):
  - *The affordance was **built and dormant**, not missing* — `ExplanationPanel` already rendered the NCERT button whenever a row carried `ncertPage`, and **zero of 54 rows had one**. The "missing feature" was **data** → #457 (54→73 rows, 65 pages).
  - *★★ The catalogue is **two files and only one ships*** — `handoff/curation/conceptFigureCatalogue.curated.ts` is imported by **NOBODY** (the app tsconfig includes only `src`); the wired copy is `conceptVisualCatalogue.data.ts`. **A brief scoped to the handoff file alone would have shipped ZERO student-visible change** → escalated per §4; owner granted a narrow, **now-expired** grant. **And the two had ALREADY drifted** (#448's gap-fill rows + the 2026-07-16 label fixes lived only in `data.ts`) ⇒ re-sync **curated ← data** → **[FU-CATALOGUE-SYNC-GUARD]** (nothing enforces it; it rotted in one PR cycle).
  - *★★ The repo's own derived NCERT data is not a source* — `page_pdf` is **0-based in some specs and 1-based in others** (25/62 off by one; **Light's is plain wrong**), the `source_ledger` **misplaces electricity** (series 192→**182**), and the page field is named **three ways**. ⇒ every page verified against the official PDF (**folio AND section heading**) → the method the owner's ×2 clicks then validated on live content.
  - *★★ Coverage was capped by **vocabulary**, not by figures* — the live photosynthesis miss cannot be fixed by a catalogue row: **no such `boardEssentials` row exists**, and CI hard-fails a non-live label. **The gate did its job by refusing.** Same shape: the human brain (Fig 6.3, extracted, board-heavy, no row) → **[FU-TUTOR-VOCAB-BRAIN-ROW]**. *The missing thing is the CONCEPT ROW, not the figure.*
  - *★★ The page was permanently second-class, and its promotion was **dead code without a prerequisite*** — `resolveConceptVisual` stated the ceiling in its own comment; and `catalogueFiguresForTopic` hid every `best.kind==="none"` row, i.e. **the one row whose only visual was the page** → #459 (priority reorder, **15/73 rows**, + the filter fix). *A rationale can be TRUE WHEN WRITTEN and rot — the same species as #451's "third 5 MB constant".*
  - *A body kind whose asset isn't proven before render* — images are disk-gated by CI, but an NCERT page is fetched from Storage **at render time** ⇒ the panel must **fail closed** to the honest gap. *Queued elsewhere:* **[FU-NCERT-OFFSETS-MATHS-CH9]** (no `maths/ch9` offset ⇒ heights-&-distances can never offer a page) · **[FU-SCOPE-GUARD-HANDOFF-LANE]** (repo-root `handoff/` matches no lane; the `_handoff/` near-miss hides it).
- **Worksheet** (originally "a responsive generator"):
  - *Scorecard popup* — graded results needed a summary surface, not a wall of per-question text → PR-A (#295).
  - *Worksheet nomenclature `WS-{S}-{TOPIC}-{NN}`* — durable records and "which worksheet" need a stable identity → PR-A device-local, PR-B durable.
  - *Four-type breakdown on the scorecard* — the MI moat had to be reflected at the worksheet surface → PR-A.
  - *Branded graded PDF* — students wanted to keep/share the graded sheet → PR-A.
  - *Durable per-student record (uniqueness + journey + scorecard persistence)* — device-local couldn't guarantee fresh questions or a Me/Progress journey → PR-B (#321) MERGED, and now genuinely LIVE end-to-end after **#322** (`706cc12`). *Discovered while live-verifying PR-B:* the record was merged but non-functional — Firestore's `getFirestore` init threw on every `undefined`-bearing attempt doc and fire-and-forget `.catch` hid it (see D32). #322's `initializeFirestore(..., { ignoreUndefinedProperties: true })` fixed it; owner live-verified the durable `practiceInsights/{uid}/attempts` write on production. This does NOT flip Me/Progress to ✅ (the visual journey redesign is still pending) — it makes the persistence FOUNDATION the redesign reads from actually work.
  - *Parent/teacher view foundation* — once a durable record existed, seeding the parent/teacher storage became cheap and obvious → PR-B foundation; the VIEW is a later deliberate feature.
  - *Universal topicKey resolution* (discovered #357 live-verify) — the bank stores **51 distinct `topicKey` for ~26 chapters** (25 Title-Case + 26 slug), but the surfaces match RAW slugs, so **4 Science chapters (`chemical-reactions-equations`/`acids-bases-salts`/`metals-non-metals`/`reproduction` ≈ 1,180 Qs) return ZERO**, and `WorksheetGenerator.tsx`'s `q.topicKey === t.key` raw compare silently disables enrichment on Title-Case chapters. This is a **CROSS-SURFACE** defect — **Chapter Test and Full Mock carry it LATENTLY** — so the cure is resolve-everywhere (read AND write) + a CI guard (prior piecemeal fixes reappeared for lack of one), not a worksheet-local patch → **[FU-TOPICKEY-UNIVERSAL] (P0)**, Phase-2 [FU-BANK-TOPICKEY-NORMALISE]/[FU-MI-TOPICKEY-BACKFILL]. Its own scoped PR; do NOT attempt piecemeal. **UPDATE -- SHIPPED (#363, `6ecf15f`), owner live-verified.** C2 migrated all 34 orphan keys losslessly (assembled bank re-verified: **7084 served / 0 dup / 0 orphan / 26 canonical keys**); C3 wired a **dual-style Guard A** + an **authoritative import-based runtime proof** into CI so the disease cannot regenerate. The 4 zeroed Science chapters now return questions. Corrected the diagnosis numbers against the ASSEMBLED bank (true count **7084**, orphan volume **2,563**; the "51 distinct keys" was really 60 raw / 34 orphan). CROSS-SURFACE, so **no single surface completion cell flips** -- Worksheet/Chapter Test/Full Mock now all read correctly, but their redesign cells are unchanged. Discovered scope: the aggregator `canonicalQuestionBank.ts` itself holds 26 inline served questions -> [FU-AGGREGATOR-INLINE-QUESTIONS]; the mastery/schedule storage-key layer is a C1-preserved separate scheme -> [FU-TOPICHUB-MASTERY-STORAGE-KEY].
  - *Session-record DATA LAYER (Progress-Journey ARC · PR-1, #338 `d704b1c`)* — the durable per-COMPLETED-session record (`sessionRecords/{uid}/records/{code}`) + the ONE `progressStore` aggregation reader + durable cross-device `#NN` + `perQuestionRef` (review-my-answers) generalise the PR-B per-ATTEMPT record to the graded-SESSION altitude. This is the connectivity spine the Universal Scorecard (arc PR-2), per-surface histories (PR-3), **Me/Progress** (PR-4), and the Home ungraded nudge (PR-5) all READ — so those surfaces' redesigns now have their data foundation. **No completion cell flips yet** (data plumbing only; the reading surfaces are the later arc PRs). New top-level Firestore collection → owner-deployed rule `dc73360`.
  - *Universal `<ResultsScorecard>` (Progress-Journey ARC · PR-2, #341 `8c4c159`)* — the worksheet scorecard (PR-A discovered scope) was extracted into ONE shared results shell (`components/results/ResultsScorecard.tsx`) + a typed 4-surface variant interface (`scorecardVariants.ts`). Worksheet + Quick Practice variants are LIVE and behaviour-identical (worksheet proven byte-identical = the non-regression gate); Chapter Test + Full Mock are `deferred:true` config seams so those rebuilds (below) FILL config, not re-architect. Presentational — writes nothing (§1a). The old per-surface `WorksheetScorecard.tsx` was deleted (absorbed). No completion cell flips (both live surfaces already ✅); this is the shared chrome the per-surface histories (PR-3), Me/Progress (PR-4), and the CT/FM rebuilds will reuse.
  - *Per-surface HISTORY section (Progress-Journey ARC · PR-3, #344 `a4c3eec`)* — `components/results/SurfaceHistory.tsx` renders the durable session records as a "Your worksheets" list on the WorksheetGenerator BUILD view (rows: code/title/date/score-chip-or-awaiting-pill/four-type dot-strip + honest empty; a `getSubjectProgress` vs-last-time chip honest-or-silent; tap-row → READ-ONLY `<ResultsScorecard>` re-open, no `perQuestionRef` reconstruction). CONSUMES `progressStore` read-only; PR-2 files edited additively. This proves the arc READ-LAYER on the one LIVE graded surface — CT/FM history are deferred `SURFACE_COPY` seams pending those surfaces' rebuilds. No completion cell flips (Worksheet already ✅ Built/Redesigned; discovered-scope depth). C2 note: the vs-last-time chip is a subject-level MONTH trend, not a literal per-worksheet delta (possible fast-follow — OPEN_QUESTIONS).
  - *Progress-memory ENGINE (`getWindowedProgress`, PR-B, #403 `894ef6a`)* — the launch-blocker DATA layer: the ONE cross-device, multi-rung windowed aggregation (subject/topic/concept-bank-matched/section/mistake-type, honest-or-silent per rung) arc PR-4 + scorecards consume, over the durable streams honoring uid. Extends `progressStore` (the `void uid` device-local seam → real cloud read); new pure `progressBankIndex.ts`; additive read-only `getAllSessionPerQuestionFromCloud`. mistake-type = composition share over fully-graded only (adversarial review caught a pending-record rate fabrication); no rollup, `firestore.rules` untouched, sessionRecords WRITE shape byte-unchanged. A minimal desktop before→now arc (`ProgressWindowArc`) reads it. **No completion cell flips** — the visual redesign is arc PR-4, and **Mobile stays 🟡: owner live-verify found the arc renders ONLY in `DesktopMePage` (≥1024px); mobile still shows the legacy `pages/app/Me`** → [FU-MOBILE-ME-PROGRESS-PARITY] (arc PR-4, non-negotiable), plus [FU-PROGRESS-WINDOW-SPLIT-UX] + [FU-TOPICHUB-PROGRESS-ARC]. The engine is correct; these are consumption-surface gaps (OPEN_QUESTIONS).
  - *BUILD view redesign + history overlay + pending banner + unique PDF filename (#349 `b4f2162`)* — the WorksheetGenerator BUILD view was rebuilt to the locked "A · Smart default": a smart-default hero + a NEW **Preview step** (real section bar/counts/marks, computed enrichment callout, 3 real samples, honest bank-shortfall), all prior controls preserved behind **Customise**, MI as one honest toggle. **ONE `candidate` set feeds hero → preview → generate** (shown count == generated count). The PR-3 in-page `<SurfaceHistory>` mount was **moved off the page body** into a header-control OVERLAY (`WorksheetHistoryPanel`) that reuses SurfaceHistory's rows + read-only scorecard re-open unchanged (`embedded`/`pendingOnly` props only). New `WorksheetPendingBanner` surfaces ungraded worksheets (1 → deep-link Upload-now attaching to the EXISTING record via #338 idempotency; ≥2 → panel filtered to pending). PDF filenames now carry the unique `code` on all 3 paths. **No completion cell flips** (Worksheet already ✅ Built/Redesigned; discovered-scope depth). Closes 2 of the 3 owner-found worksheet bugs post-#344 (PDF filename + history placement; grader MCQ was #348). The generated "ready" view / `WorksheetGradePanel` / Practice hub / Topic Hub UNCHANGED. New FUs: [FU-MI-SCOPE-RELATIVE], [FU-MI-ENRICH-WITHIN-TOPIC], [FU-BUILDER-PREVIEW-AFFORDANCE].
  - *Scope-relative MI + within-topic section enrichment + Preview affordance (#353 `f8c1536`)* — the dispatched follow-up to #349, closing the three FUs above. MI is now **SCOPE-RELATIVE** (new pure `worksheetMiSelector.ts`: `scopeHotspot` = weakest in-scope topic vs `globalHotspot`), the single locked box **SPLIT into its true causes** (no data / weak-area-elsewhere + one-tap "Focus on / Add {topic}" / this-topic-IS-the-weak-area / signed-out — a student with MI data is never told to "grade a worksheet first"), and **within-topic SECTION enrichment is LIVE** for single-topic scope (section via the CBSE `totalMarks` band proxy — honest-unknown for non-band values, never a fabricated section; additive `orderPoolBySectionBoost` in `worksheetModel.ts`, capped at real availability, gated on the drawable pool so the toggle is never a no-op; cross-topic `MI_BOOST` byte-unchanged; NO schema change / no new writes). **FIX B** — desktop `position:sticky` Preview footer + drawer-foot Preview. 6 files, all `components/worksheet/`, zero forbidden/gated. **No completion cell flips** — Worksheet MI already ✅; scope-relative DEPTH (§2a), owner live-verified + squash-merged. CI quality-gate GREEN + Vercel PASS; 11-agent adversarial review → 5 low findings all fixed + SHIP. New FUs: [FU-WS-ENTRY-CONTEXT] (builder ignores the entry topic — `WorksheetGenerator()` takes no props, defaults to `topics[0]`), [FU-WS-MULTITOPIC-MI-AGGREGATE] (`weakestTopic()` names one topic → multi-topic should aggregate), [FU-WS-PREVIEW-BUTTONS] (drop the sticky, keep hero+drawer-foot), [FU-WS-MI-SWITCH], [FU-WS-MI-COPY], [FU-MOBILE-VERIFY-GAP] (mobile ≤360px never mockup-designed/live-verified — every future mockup ships a mobile frame + every live-verify includes a 360px check).
- **Topic Hub** (originally "an IA layout"):
  - *Exact mark-band filter* — concept-row Practise leaked wrong-mark questions through coarse buckets → PR-E1.
  - *Two-pool count divergence fix* — the "N available" hint and the displayed set drew from different samples → PR-E1.
  - *Concept rows FULLY SEEDED* — only 14 topics had real authored `boardEssentials`; the other 12 fell back to the generic `buildSampleActionable` "core ideas" rows → #337 authored real CBSE-2026-27 concepts for all 12, so **26/26 topics now render real board-essential concepts** (none on the fallback; `buildSampleActionable` retained as the net). Pedagogy sign-off (selection + mark bands) deferred to student-QC ([FU-TOPICHUB-PEDAGOGY-REVIEW]).
- **Notes** (content track):
  - *Visible-tree vs the responsive win (v1.3, #356 `629457e`)* — v1.2 made the mindmap responsive + collapsible, but it read FLAT. The brief blamed a collapsed default; ground-truth re-derivation showed the OPPOSITE — all three specs are **depth-2** trees already fully expanded at `useState(depth <= 1)` (no branch ever rendered a closed caret; leaves carry no caret). The real defect was **visual legibility** (~24 near-identical full-width cards at 16px indent don't read as a tree). Cure: PRESERVE the open-state, redraw as a real tree (per-branch `--mm-accent` rail + connector elbows + root › branch › leaf weight) while keeping the ≤380px no-overlap win. **Reusable lesson:** verify a brief's "collapsed/broken" claim against the actual rendered data before coding — here the fix was visual, not behavioural (the JS default is unchanged). Also surfaced [FU-PNPM-PACKAGEMANAGER-PIN] (a fresh worktree's `--frozen-lockfile` install fails `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH`).
- **Chapter Test (#374 — BUILT):**
  - *Scorecard depth = section + four-type, not concept* — the locked scorecard lands a by-section (A–D) lens + the four-type MI, but NOT a subtopic-level ("concept") weak-area breakdown. `subtopic` IS on `CanonicalQuestion`, so a concept lens is derivable (FM-parity) → **[FU-CT-CONCEPT-LENS]**, a fast-follow before the `MockViewGate` flips. **UPDATE — SHIPPED (#380, `5bd148c`).** `deriveChapterTestConceptLens(response, questions)` derives the subtopic lens (join `qNumber → paper questionId → canonical subtopic`), rendered between the section lens and the four-type; derived-at-render / honest-unknown / `sectionBreakdown` stays null / ALL resolved concepts sorted by loss. Signature took a 2nd `questions` arg because the grade response carries `qNumber`, not `questionId`.
  - *Full-screen test still shows the DesktopShell global header* — the locked test-taking view is meant to be chrome-less/full-screen, but the global product header persists (restyling it is a forbidden-file `DesktopShell` change). Owner to decide: a global header restyle vs a chrome-less test surface → **[FU-CT-HEADER-UNIFORMITY]**, fast-follow before the gate flips. **UPDATE — SHIPPED (#380, `5bd148c`), route-scoped.** Recon reframe: the chrome on the test was the **NON-shell legacy navbar**, NOT `DesktopShell` — so `DesktopShell.tsx` is byte-unchanged, and `isBareFullScreenRoute` (App.tsx, owner-authorized bare-route exception) suppresses the legacy header + mobile BottomNav on `/chapter-test` at both widths. Owner chose the chrome-less test over a global restyle; the product-wide legacy-header retirement is the new open **[FU-RETIRE-OLD-GLOBAL-HEADER]**.
  - *Reopen-from-history downloads* — the read-only reopen is the PR-3 light re-open (score + four-type + derived lens + Done); graded/solution PDF on reopen needs paper reconstruction from `questionIds` → **[FU-CT-REOPEN-DOWNLOAD]** (deferred).
  - *Balanced PYQ+fresh sourcing exposed 34 unscorable Section-A MCQ keys (#397 `6db7f1d`)* — wiring the CT draw to `drawBalancedSet` was sourcing-only, but writing the test to assert the REAL grader contract (not seed luck) revealed a **CROSS-SURFACE bank defect**: 34 MCQs bank-wide whose `answer` resolves to NO option under the grader's `norm`, so any drawn into **CT or FT** Section A can never be scored correct → **[FU-BANK-UNRESOLVABLE-MCQ-KEYS]** (bank lane, before-launch scoring-correctness fix; full id-list in OPEN_QUESTIONS + the report). Distinct from the repaired [FU-BANK-CORRUPT-KEYS] 13. Lesson: assert the downstream contract a change feeds into (here the grader), not just the change's own shape — the test that "just verifies the wire" is where latent data defects surface. Also surfaced [FU-FM-BLUEPRINT-TEST-SEED-LUCK] (the FT test's identical strict assertion passes only because seed 11 misses the bad keys). No completion cell flips (sourcing DEPTH on the already-built CT surface; [FU-CT-BALANCED-MIX] CLOSED).
  - *Mis-banded 5-mark Section-D rows drained (#504 `b810055`, owner LIVE-VERIFIED)* — a sibling bank-content defect surfacing on **CT/FM Section D**: **44 rows sat at `section:"D"/marks:5` while being objective or short-content questions** (the owner's live `TG3-056` "find cosec 60°" grading as a 5-marker; MCQs surfacing as absurd 5-mark Section-D items). Data-only relabel to true CBSE value — **37 MCQ/AR → A/1** (format unchanged ⇒ stay objective, binary 0-or-1; `test:objective:dedup` PASSED), **7 short VSA → B/2** (each PYQ-grounded at fallback level 1, `solutionSteps` re-authored to the 2-mark scheme). The count was **44, not the spec's ~76** — short-*prompt* genuine-`Long` proofs ("Prove √2 irrational") are correctly banded and excluded (the Class-(a)/(b) boundary). Resolves **[FU-BANK-SCARCE-BAND-MISBANDING] Class (a)** + the co-tracked **[FU-AITIER-MARKS-MISMATCH]** (its shrink-only `PACK_5MK_SHORT_BACKLOG` emptied — the one companion edit outside `data/`, owner-approved). **CLASS (b)** (~178 under-stepped genuine-5-mark rows) STILL OPEN — a different defect, do not conflate. **No completion cell flips** (bank-content correctness on the already-built CT/FM banding). Lesson: measure the rendered kind before relabelling — a concise prompt is not a short question.
- **Full Mock (#391 — FT finalize):**
  - *A third old-engine dead link* — the plan named two Home-side retargets (the per-subject tiles); the build found a THIRD `/mock-builder` dead link (the mistake-strip "Add weak-area to next mock"). Same ratified treatment applied (re-point + honest "Open Full Test" relabel — no weak-area claim), flagged-not-silent, owner approved. Lesson: retiring a surface means grepping for EVERY route-literal referrer, not just the entries a plan names — which also surfaced [FU-RETIRE-EXAM-SIMULATION-LINKS] (6 legacy pages still on the OTHER old engine).
  - *Pre-existing vitest rot* — running the FULL suite for the nav proof exposed 6 failures in 3 untouched files that reproduce on trunk (invisible to CI, which runs the matrices not vitest) → [FU-VITEST-PREEXISTING-FAILURES].
- **Check & Improve (#472 — question-side parity):**
  - *A frozen five-site map was one server site short* — the new `"question"` `QrHandoffMode` also had to be allow-listed server-side in `qrUploadChannel.cjs` (`VARIANTS`), which coerced any unknown mint to `'document'`. The five CLIENT sites alone would have shown a QUESTION student "your answers" on the phone. Found by tracing the round-trip (mint → `peekSlot`), not by the spec; proven with a channel-test `mint→peek` assertion. **A frozen enumeration is a strong prior, not a completeness proof.** C&I Scope stays **Settling** (no new open design question — the discovery was a completed catch, not deferred work).
- **Check & Improve (#466–#470 — the convergence arc):**
  - *13 `matchMedia("(max-width:960px)")` layout sites* in the "desktop" twin drove an `isNarrow` flag through BOTH grids — the twin measured the WINDOW, so an 820px overlay was already broken. The convergence was structurally larger than "delete a twin"; the rule was rewritten from "never `useIsDesktop`" [a hook] to "no window-derived value drives layout" [a behaviour]. → #466.
  - *The CI acceptance gate had never run its MI/FORBIDDEN checks* — `checkout@v5` at default depth 1 hid the base ref, so the script silently skipped on every run [incl. #466’s "fully green"]. A whole class of green-proves-nothing; fixed with `fetch-depth: 0`, a fixed-SHA MI anchor, and a hard-fail-on-missing-ref in CI. → #469.
- **Check & Improve (#395 — C&I PR-1, the SessionSurface plumbing):**
  - *The #348-flagged open design question, DECIDED + BUILT* — [FU-CI-SCORECARD-VARIANT] ("C&I writes no session record / isn't a `SessionSurface`") was resolved by the locked C&I spec 2026-07-10 + the 2026-07-12 dispatch: full session surface, `topicKeys[]` always populated WITH provenance (`topicSource`, mirroring `marksSource`). The "record with optional topic" alternative was rejected — an inferred topic is signal, not absence.
  - *Provenance over re-detection* — the correction UX already existed; PR-1 tagged its OUTPUT (`topicTouched` flag → confirmed/inferred; empty slug → mixed) instead of building a picker. `bank-matched` sits RESERVED in the union until a real matcher exists ([FU-CI-TOPICSOURCE-BANK-MATCHED-RESERVED]).
  - *The honest MIX ceiling* — until per-question topic (arc PR-2), a mixed paper's topic count is UNKNOWABLE: the history chip is a plain "Mixed topics" (the mock's "3 topics" literal would have fabricated a number — the dispatch's own honesty rule overrode its mock), and mixed sessions write `topicKeys: []`, feeding marks + four-type only, said out loud on the scorecard.
  - *Grade-time minting* — the lazy export-only code mint was WHY single-question sessions vanished; owner decision: mint at grade time, every graded session gets a record, `couldNotRead`-only gets none.
  - *One forced type ripple* — expanding the `SessionSurface` union forced a +4-line copy-seam entry in `SurfaceHistory.tsx` (`Record<SessionSurface,…>` exhaustiveness); flagged, owner-ratified. Lesson: a union expansion's ripples are found by tsc, not by the plan — budget for exhaustive-Record consumers.
- **Me-Progress:** *(none yet — Settling; expect discoveries during its redesign; log them here as they surface.)*

## 2b · OPEN DISCOVERED ITEMS NOT YET PLACED
(Discovered-necessary work that hasn't been assigned to a PR yet — the holding pen so nothing falls through.)
- *(none open right now — PR-B holds the current Worksheet discoveries.)*
- **[FU-AGGREGATOR-INLINE-QUESTIONS]** (from #363) — relocate the 26 inline served questions in `canonicalQuestionBank.ts` to a `questionBanks/**` pack so decision 3A ("migrate questionBanks-only") holds literally. Tracked in OPEN_QUESTIONS_AND_FOLLOWUPS.
- **[FU-TOPICHUB-MASTERY-STORAGE-KEY]** (from #363) — reconcile the mastery/schedule storage-key scheme (`normalizeTopicKeyForStorage` in `topicHubMastery.ts` + the dormant SR engine) with the canonical vocabulary; migration-sensitive (C1 preserved the key to avoid orphaning stored mastery). Tracked in OPEN_QUESTIONS_AND_FOLLOWUPS.
- **[FU-BANK-UNRESOLVABLE-MCQ-KEYS]** (from #397) — 34 MCQs bank-wide whose `answer` string-resolves to NO option under the grader's `norm`; unscorable if drawn into CT/FT Section A. **Before-launch scoring-correctness fix, bank lane.** Full 34-id list + failure classes in OPEN_QUESTIONS_AND_FOLLOWUPS + `report-ct-balanced-mix-2026-07-13.md`. 6 are Batch-5 REP2-* AR items → the bank-expansion authoring template must enforce `q.answer` = exact option text. Pairs with [FU-FM-BLUEPRINT-TEST-SEED-LUCK] (relax the FT test's strict key assertion, or fix the keys first).

## 3 · THE UPDATE DISCIPLINE (the culture that keeps this honest)
The tracker stays fresh because it rides the ritual that ALREADY happens, not a new separate process.

**Trigger A — every PR (the agent).** When a PR moves a surface's status, the agent flips the cell(s) here **in the same docs-handoff PR** it already files alongside CURRENT_STATE/ROADMAP. One line added to `handoff/templates/session-update-template.md` and to CLAUDE.md's handoff ritual: *"Update SURFACE_TRACKER.md cells for any surface this PR moved; if none moved, state so."* No flip is silent.

**Trigger B — every session (the cofounder / Claude).** At session START, reconcile the matrix against the repo (same verify-before-asserting rule — confirm a cell marked ✅ is actually true in the code) and flag any drift. At session END, ensure the matrix reflects what moved. The cofounder owns the *accuracy* of this file; the agent owns the *per-PR flip*.

**Trigger C — every live-verify (the owner).** When Chetan live-verifies a surface, the **Verified** cell flips ✅ (he says so; the agent or cofounder records it). A surface is never "done" on static work alone — ⚠️ until the owner verifies.

**Trigger D — the moment scope is DISCOVERED (anyone, mid-work).** When, mid-PR or mid-design, a new piece is decided necessary that wasn't in the plan, treat it as a first-class event, not a silent expansion:
1. **Log the decision** in the repo's `handoff/DECISION_LOG.md` with the rationale ("decided X necessary because …").
2. **Add it to §2a** under that surface (what · why · where it went), and keep the surface's **Scope = `Settling`** until the dust settles.
3. **Decide placement:** small + tightly coupled → fold into the open PR and note it in the report; non-trivial or separable → **spawn a NEW queued PR** (PR-A → PR-B was exactly this) and park it in §2b until assigned. **Default to spawning, not swelling** — a PR that grows mid-flight is the one most likely to slip past review. A surface only flips to `Locked` when no obvious discovered work remains.

**Cadence & milestones.** The matrix is the standing "are we there yet" board. A surface going fully green across all its applicable columns is a milestone — a one-line SESSION_LOG entry. The soft-launch gate is met when every CORE surface row (Check&Improve, Quick Practice, Topic Hub, Worksheet, Chapter Test, Full Mock, Me/Progress, Tutor, Home, Landing, Login) is ✅/✅ across Built · Redesigned · Desktop · Mobile · MI · Verified.

**Anti-rot guarantee.** Because the flip lives inside the existing post-PR handoff (the thing the agent does every single PR), it cannot drift far. The classic failure — a standalone tracker nobody updates — is avoided by *not* making it standalone.

## 4 · READING THE BOARD RIGHT NOW (so the path is unambiguous)
- **Mature / done (5):** Check & Improve, Quick Practice, Topic Hub, Login — plus Worksheet pending only the owner live-verify.
- **The surface-completion critical path (your stated priority):** **Chapter Test redesign → Full Mock rebuild → Me/Progress redesign.** These three are the bulk of "surfaces complete + responsive both + MI through." Chapter Test is next (design first); it establishes the scorecard-and-sheet + upload-grade pattern that Full Mock and Me/Progress reuse.
- **The cross-cutting mobile-drift risk:** several surfaces are 🟡 on Mobile because they still route to an OLD design (the split-component legacy). PR-G's deletion of dead old-mobile surfaces + per-surface convergence to one responsive component is what turns those ✅. Track it per surface here, not as a vague "make it responsive" task.
  - **Mobile account chrome is now app-wide via `MobileShell` (#410, `f662fbe`).** The account avatar-dropdown (desktop-parity: read-only subscription, same manage-subscription URL + logout) lives once in the shared `MobileShell`, so every mobile page that uses it inherits it; the old global mobile brand bar's one-header treatment (`isMobileSelfChromedRoute`) now covers `/browse`, `/welcome`, `/me`, `/check-improve`, `/intent`, `/practice/worksheets/ready`. **No completion cells flipped** — this is cross-cutting chrome, and the surfaces it touched were already ✅. **Discovered gap:** only 4 MobileShell surfaces are actually routed (the "12+ pages" was stale), and **`/exam-trends` + `/practice` still render the OLD global brand bar** (they don't use MobileShell) → **[FU-MOBILE-OLD-HEADER-TRENDS-PRACTICE]** (C&I PR-2 item E). `DesktopShell.tsx` byte-unchanged; shared status derivation now in `utils/accountStatus.ts` (desktop migration = [FU-DESKTOP-ACCOUNT-MENU-SHARE]).
- **MI through-and-through:** ✅ on Check&Improve, Quick Practice, Worksheet. **Gaps:** Chapter Test (MCQ-only today — needs the E2b upload loop for subjective + mistake-type MI) and Full Mock (⬜). Closing those two is "MI through-and-through."
- **Data (parallel, later):** extraction (next folder = Foundation 5-mark LA/proofs) and Notes authoring enrich the banks gradually; they do NOT block the architecture gate.

> **2026-08-04 · WAVE 5B (#595-#598, trunk `1adce673`).** Surfaces moved: **paywall/upgrade sheet** (GATE-2 - the sheet replaces the red box; the *visible* locked-CTA layer did NOT ship, `GATE-3` in Wave 5C) and **SEO/metadata** (META-1 - canonical, title, description, sitemap, `llms.txt`). Server-only lanes PG-1 and SEC-1 moved no student-facing surface. **Scope discovered:** `[FU-AUTH-SIGNUP-ROUTE-UNREACHABLE]` - `/sign-up` is linked from nowhere, so every new account is created with no `displayName`; that surface is **Settling**.
